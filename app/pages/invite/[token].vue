<template>
  <div class="space-y-3">
      <template v-if="state === 'loading'">
        <p class="my-3 text-sm text-muted">Verificando convite...</p>
      </template>

      <template v-else-if="state === 'needLogin'">
        <h1 class="text-highlighted">Você foi convidado!</h1>
        <p class="my-3 text-sm text-muted">Faça login ou crie uma conta para aceitar o convite e acessar o grupo da família.</p>
        <div style="display: flex; flex-direction: column; gap: var(--ds-space-3)">
          <UButton :to="`/login?redirect=/invite/${token}`" block>Entrar com conta existente</UButton>
          <UButton :to="`/signup?redirect=/invite/${token}`" block>Criar nova conta</UButton>
        </div>
      </template>

      <template v-else-if="state === 'confirming'">
        <h1 class="text-highlighted">Aceitar convite?</h1>
        <p class="my-3 text-sm text-muted">
          Ao aceitar, você passará a ver os dados do grupo da família. Seus dados atuais continuarão existindo mas você precisará de outro convite para voltar.
        </p>
        <div style="display: flex; flex-direction: column; gap: var(--ds-space-3)">
          <UButton block :loading="accepting" @click="accept">
            {{ accepting ? 'Aceitando...' : 'Aceitar convite' }}
          </UButton>
          <UButton to="/" block variant="soft">Cancelar</UButton>
        </div>
      </template>

      <template v-else-if="state === 'success'">
        <div style="width: 48px; height: 48px; background: color-mix(in srgb, var(--success) 15%, transparent); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 16px">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--success)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
        </div>
        <h1 class="text-highlighted">Convite aceito!</h1>
        <p class="my-3 text-sm text-muted">Você agora faz parte do grupo da família.</p>
        <UButton to="/" block variant="soft">Ir para o início</UButton>
      </template>

      <template v-else-if="state === 'error'">
        <h1 class="text-error">Convite inválido</h1>
        <p class="my-3 text-sm text-muted">{{ errorMsg }}</p>
        <UButton to="/" block variant="soft">Voltar ao início</UButton>
      </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

definePageMeta({ layout: 'auth' })
const route = useRoute()
const supabase = useSupabaseClient()

const token    = route.params.token as string
const state    = ref<'loading' | 'needLogin' | 'confirming' | 'accepting' | 'success' | 'error'>('loading')
const errorMsg = ref('')
const accepting = ref(false)

onMounted(async () => {
  if (!supabase) { state.value = 'error'; errorMsg.value = 'Autenticação não configurada.'; return }
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    state.value = 'needLogin'
    return
  }
  state.value = 'confirming'
})

const accept = async () => {
  accepting.value = true
  try {
    await $fetch('/api/invitations/accept', {
      method: 'POST',
      body: { token }
    })
    state.value = 'success'
  } catch (err: any) {
    errorMsg.value = err?.data?.statusMessage ?? 'Erro ao aceitar o convite.'
    state.value = 'error'
  } finally {
    accepting.value = false
  }
}
</script>
