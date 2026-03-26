import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import { sendPushNotification } from '../lib/push'

export const useVotacion = (groupId, userId) => {
  const [votacionesPendientes, setVotacionesPendientes] = useState([])

  useEffect(() => {
    if (!groupId || !userId) return

    cargarVotacionesPendientes()

    // Suscripción realtime
    const channel = supabase
      .channel('vote_requests')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'vote_requests'
      }, () => {
        cargarVotacionesPendientes()
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'votes'
      }, () => {
        cargarVotacionesPendientes()
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [groupId, userId])

  const cargarVotacionesPendientes = async () => {
    if (!groupId || !userId) return

    // Obtener usuarios del grupo para filtrar
    const { data: groupUsers } = await supabase
      .from('users')
      .select('id')
      .eq('group_id', groupId)

    const groupUserIds = (groupUsers || []).map(u => u.id)

    // Obtener vote_requests pendientes
    const { data } = await supabase
      .from('vote_requests')
      .select(`
        *,
        completions(
          *,
          habits(name, level),
          users!completions_user_id_fkey(nickname)
        ),
        requested_by_user:users!vote_requests_requested_by_fkey(nickname)
      `)
      .eq('status', 'pending')

    // Filtrar por grupo
    const delGrupo = (data || []).filter(vr =>
      vr.completions && groupUserIds.includes(vr.completions.user_id)
    )

    // Obtener votos del usuario actual para filtrar las ya votadas
    const { data: myVotes } = await supabase
      .from('votes')
      .select('vote_request_id')
      .eq('user_id', userId)

    const myVotedIds = new Set((myVotes || []).map(v => v.vote_request_id))

    // Filtrar: no votadas por el usuario y no son del propio usuario
    const pendientes = delGrupo.filter(vr =>
      !myVotedIds.has(vr.id) &&
      vr.completions.user_id !== userId
    )

    setVotacionesPendientes(pendientes)
  }

  const solicitarVotacion = async (completionId, motivo) => {
    // Verificar que no haya votación activa para esta completion
    const { data: existente } = await supabase
      .from('vote_requests')
      .select('id')
      .eq('completion_id', completionId)
      .maybeSingle()

    if (existente) {
      throw new Error('Ya hay una votación en curso para esta foto')
    }

    // Crear votación
    const { data: request, error } = await supabase
      .from('vote_requests')
      .insert({
        completion_id: completionId,
        requested_by: userId,
        reason: motivo
      })
      .select()
      .single()

    if (error) throw error

    // Obtener datos de la completion para notificar
    const { data: completion } = await supabase
      .from('completions')
      .select('user_id, habits(name)')
      .eq('id', completionId)
      .single()

    // Notificar a todo el grupo EXCEPTO el acusado
    const { data: grupoUsuarios } = await supabase
      .from('users')
      .select('id')
      .eq('group_id', groupId)
      .neq('id', completion.user_id)

    const notifyIds = (grupoUsuarios || []).map(u => u.id)
    await sendPushNotification(
      notifyIds,
      '🗳️ Votación solicitada',
      `Se pidió votar una foto de ${completion.habits?.name || 'un hábito'}`
    )

    await cargarVotacionesPendientes()
    return request
  }

  const votar = async (voteRequestId, voto) => {
    // Verificar que el usuario no sea el acusado
    const { data: request } = await supabase
      .from('vote_requests')
      .select('completions(user_id)')
      .eq('id', voteRequestId)
      .single()

    if (request.completions.user_id === userId) {
      throw new Error('No podés votar tu propia foto')
    }

    // Insertar voto
    const { error } = await supabase
      .from('votes')
      .insert({
        vote_request_id: voteRequestId,
        user_id: userId,
        vote: voto
      })

    if (error) throw error

    // Verificar si todos votaron
    await verificarResultado(voteRequestId)
  }

  const verificarResultado = async (voteRequestId) => {
    const { data: request } = await supabase
      .from('vote_requests')
      .select(`
        *,
        completions(user_id)
      `)
      .eq('id', voteRequestId)
      .single()

    // Contar votos
    const { data: allVotes } = await supabase
      .from('votes')
      .select('vote')
      .eq('vote_request_id', voteRequestId)

    // Contar usuarios del grupo (excepto el acusado)
    const { count: totalVotantes } = await supabase
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('group_id', groupId)
      .neq('id', request.completions.user_id)

    const todosVotaron = allVotes.length === totalVotantes
    const expirado = new Date(request.expires_at) < new Date()

    if (todosVotaron || expirado) {
      const rechazos = allVotes.filter(v => v.vote === 'reject').length
      const aprobaciones = allVotes.filter(v => v.vote === 'approve').length

      const rechazada = rechazos > aprobaciones

      // Actualizar status de la votación
      await supabase
        .from('vote_requests')
        .update({
          status: rechazada ? 'rejected' : 'approved'
        })
        .eq('id', voteRequestId)

      if (rechazada) {
        // Rechazar completion
        await supabase
          .from('completions')
          .update({ status: 'rejected' })
          .eq('id', request.completion_id)

        // Notificar al acusado
        await sendPushNotification(
          [request.completions.user_id],
          '❌ Foto rechazada',
          'El grupo rechazó tu foto por votación'
        )
      } else {
        // Foto aprobada → notificar al objetante
        await sendPushNotification(
          [request.requested_by],
          '🤡 Objeción fallida',
          'El grupo aprobó la foto que objetaste'
        )
      }
    }
  }

  return {
    votacionesPendientes,
    solicitarVotacion,
    votar,
    cargarVotacionesPendientes
  }
}
