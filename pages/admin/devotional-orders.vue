<template>
  <div>
    <h2 class="text-2xl font-bold mb-6">Devotional Orders</h2>

    <form class="bg-white p-4 rounded-lg shadow mb-6 grid md:grid-cols-[1fr_160px_auto_auto] gap-4 items-end" @submit.prevent="saveSettings">
      <label class="text-sm">Edition on sale<input v-model="settings.edition" required maxlength="100" class="w-full border p-3 rounded mt-1" /></label>
      <label class="text-sm">Price per copy (₦)<input v-model.number="settings.price" type="number" min="1" step="1" required class="w-full border p-3 rounded mt-1" /></label>
      <label class="text-sm flex items-center gap-2 py-3"><input v-model="settings.open" type="checkbox" /> Accept orders</label>
      <button class="bg-primary text-white px-6 py-3 rounded">Save</button>
    </form>

    <div class="flex flex-wrap gap-2 mb-4">
      <button v-for="f in filters" :key="f.value" :class="['px-4 py-2 rounded-full text-sm', filter === f.value ? 'bg-primary text-white' : 'bg-white shadow']" @click="filter = f.value">
        {{ f.label }} ({{ f.count }})
      </button>
    </div>

    <div class="space-y-4">
      <div v-for="o in list" :key="o.id" :class="['bg-white p-4 rounded-lg shadow', o.status === 'new' ? 'border-l-4 border-primary' : '']">
        <div class="flex flex-wrap justify-between items-start gap-3">
          <div>
            <p class="font-mono text-sm font-bold">{{ o.reference }}</p>
            <h3 class="font-bold">{{ o.fullname }}</h3>
            <p class="text-sm text-gray-500"><a :href="`tel:${o.phone}`" class="text-blue-600">{{ o.phone }}</a>{{ o.email ? ` • ${o.email}` : '' }}</p>
            <p class="text-sm text-gray-400">{{ new Date(o.createdAt).toLocaleString() }}</p>
          </div>
          <div class="text-right">
            <p class="font-bold">{{ o.quantity }} × {{ naira(o.unitPrice) }} = {{ naira(o.total) }}</p>
            <p class="text-sm text-gray-500">{{ o.edition }}</p>
            <div class="flex items-center justify-end gap-3 mt-2">
              <select :value="o.status" class="border p-2 rounded text-sm" :aria-label="`Status of ${o.reference}`" @change="setStatus(o, $event.target.value)">
                <option v-for="s in statuses" :key="s.value" :value="s.value">{{ s.label }}</option>
              </select>
              <button class="text-red-500 text-xs" @click="del(o)">Delete</button>
            </div>
          </div>
        </div>
        <p class="mt-3 text-sm text-gray-700 bg-gray-50 p-3 rounded">
          <strong>{{ o.method === 'delivery' ? 'Deliver to:' : 'Pick up at church' }}</strong>
          <template v-if="o.method === 'delivery'">{{ ' ' + [o.address, o.city, o.state, o.country].filter(Boolean).join(', ') }}</template>
          <span v-if="o.note" class="block mt-1 whitespace-pre-line">Note: {{ o.note }}</span>
        </p>
      </div>
    </div>
    <p v-if="!list.length" class="text-gray-400 mt-4">No orders here yet.</p>
  </div>
</template>

<script setup>
definePageMeta({ layout: 'admin' })
const { success, error } = useToast()
const { data, refresh } = await useFetch('/api/devotional-orders')
const { data: saved } = await useFetch('/api/devotional-orders/settings', { key: 'admin-order-settings' })
const settings = reactive({ edition: '', price: 0, open: true, ...saved.value })

const statuses = [
  { value: 'new', label: 'New' },
  { value: 'paid', label: 'Paid' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]
const orders = computed(() => data.value?.orders || [])
const filter = ref('all')
const filters = computed(() => [{ value: 'all', label: 'All' }, ...statuses].map((s) => ({
  ...s, count: s.value === 'all' ? orders.value.length : orders.value.filter((o) => o.status === s.value).length,
})))
const list = computed(() => filter.value === 'all' ? orders.value : orders.value.filter((o) => o.status === filter.value))
const naira = (n) => `₦${Number(n).toLocaleString('en-US')}`

const run = async (fn, done) => {
  try { await fn(); success(done) } catch (e) { error(e?.data?.message || 'Something went wrong. Please try again.') }
}
const saveSettings = () => run(() => $fetch('/api/devotional-orders/settings', { method: 'PUT', body: { ...settings } }), 'Saved')
const setStatus = async (o, status) => {
  await run(() => $fetch(`/api/devotional-orders/${o.id}`, { method: 'PATCH', body: { status } }), 'Order updated')
  refresh()
}
const del = async (o) => {
  if (!confirm(`Delete order ${o.reference}?`)) return
  await run(() => $fetch(`/api/devotional-orders/${o.id}`, { method: 'DELETE' }), 'Deleted')
  refresh()
}
useHead({ title: 'Admin | Devotional Orders' })
</script>
