<template>
  <div>
    <div class="pt-32 pb-20 text-white text-center px-4" style="background: linear-gradient(135deg, #0a1128 0%, #1a237e 100%)">
      <span class="text-white/60 uppercase tracking-[0.2em] text-sm">The Revelation of Life</span>
      <h1 class="text-4xl md:text-5xl font-bold mt-2">Order Apokalupsis</h1>
      <p class="text-white/70 mt-4 max-w-xl mx-auto text-sm">Printed copies of the devotional by Dr. Prince Buma, for you and everyone around you.</p>
    </div>

    <div ref="top" class="max-w-5xl mx-auto px-4 py-12 scroll-mt-20">
      <!-- Order placed -->
      <div v-if="placed" class="max-w-xl mx-auto bg-white rounded-3xl shadow-lg border border-gray-100 p-6 md:p-10" role="status">
        <div class="text-center">
          <div class="w-16 h-16 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center text-2xl"><i class="fas fa-check" /></div>
          <h2 class="text-2xl font-extrabold text-gray-900 mt-4">Order received</h2>
          <p class="text-gray-500 text-sm mt-1">{{ copies(placed.quantity) }} of the {{ placed.edition }} edition</p>
        </div>

        <p class="text-sm text-gray-600 mt-8">To complete it, transfer <strong class="text-gray-900">{{ naira(placed.total) }}</strong> and use your order number as the narration.</p>
        <dl class="mt-4 rounded-2xl border border-gray-200 divide-y divide-gray-100">
          <div v-for="r in payRows" :key="r.label" class="flex items-center justify-between gap-4 px-4 py-3">
            <div class="min-w-0">
              <dt class="text-xs text-gray-400">{{ r.label }}</dt>
              <dd class="font-bold text-gray-900 break-words">{{ r.value }}</dd>
            </div>
            <button v-if="r.copy" type="button" class="shrink-0 text-xs font-semibold text-[#1a237e] bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-xl" :aria-label="`Copy ${r.label.toLowerCase()}`" @click="copy(r.copy)">
              <i :class="copied === r.copy ? 'fas fa-check text-green-500' : 'fas fa-copy'" /> {{ copied === r.copy ? 'Copied' : 'Copy' }}
            </button>
          </div>
        </dl>
        <p class="text-sm text-gray-600 mt-5">
          {{ placed.method === 'delivery'
            ? 'We will call you to confirm your payment and arrange delivery. The delivery cost is separate and will be agreed with you first.'
            : 'We will call you to confirm your payment. Then pick up your copies at AOCMI Arena, Kazizi Mall, 90 Kwang Road, Rayfield, Jos.' }}
        </p>
        <p class="text-sm text-gray-500 mt-3">Please take a screenshot of this page so you keep your order number.</p>
        <div class="mt-6 pt-5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-sm">
          <span class="text-gray-500">Questions? <PhoneLinks /></span>
          <button type="button" class="font-semibold text-[#1a237e] hover:underline" @click="placed = null">Place another order</button>
        </div>
      </div>

      <!-- Order form -->
      <div v-else class="grid lg:grid-cols-[300px_1fr] gap-10 items-start">
        <aside class="text-center lg:sticky lg:top-28">
          <img src="/img/apokalupsis-cover.jpg" alt="Cover of the Apokalupsis devotional" class="w-44 lg:w-56 mx-auto rounded-lg shadow-2xl" />
          <template v-if="settings">
            <p class="font-extrabold text-gray-900 mt-6">{{ settings.edition }} edition</p>
            <p class="text-3xl font-extrabold text-[#1a237e] mt-1">{{ naira(settings.price) }} <span class="text-sm font-medium text-gray-400">per copy</span></p>
          </template>
          <p class="text-sm text-gray-500 mt-4">Prefer to order by phone?<br /><PhoneLinks /></p>
        </aside>

        <div v-if="!settings" class="bg-white rounded-3xl shadow-lg border border-gray-100 p-10 text-center">
          <h2 class="text-xl font-extrabold text-gray-900">Online ordering is unavailable right now</h2>
          <p class="text-gray-500 text-sm mt-2">Please call <PhoneLinks /> and we will take your order.</p>
        </div>

        <div v-else-if="!settings.open" class="bg-white rounded-3xl shadow-lg border border-gray-100 p-10 text-center">
          <h2 class="text-xl font-extrabold text-gray-900">Orders are closed at the moment</h2>
          <p class="text-gray-500 text-sm mt-2">Please check back for the next edition, or call us to ask about available copies.</p>
        </div>

        <form v-else class="bg-white rounded-3xl shadow-lg border border-gray-100 p-6 md:p-8 space-y-5" @submit.prevent="submit">
          <div>
            <label for="o-qty" class="lbl">How many copies?</label>
            <div class="flex items-center gap-2">
              <button type="button" class="step" aria-label="One copy less" @click="bump(-1)"><i class="fas fa-minus" /></button>
              <input id="o-qty" v-model.number="form.quantity" type="number" inputmode="numeric" min="1" max="1000" step="1" required class="fld qty" />
              <button type="button" class="step" aria-label="One copy more" @click="bump(1)"><i class="fas fa-plus" /></button>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <label for="o-name" class="lbl">Full name</label>
              <input id="o-name" v-model="form.fullname" autocomplete="name" maxlength="120" required class="fld" />
            </div>
            <div>
              <label for="o-phone" class="lbl">Phone number</label>
              <input id="o-phone" v-model="form.phone" type="tel" autocomplete="tel" maxlength="30" required class="fld" />
            </div>
            <div>
              <label for="o-email" class="lbl">Email <span class="font-normal text-gray-400">(optional)</span></label>
              <input id="o-email" v-model="form.email" type="email" autocomplete="email" maxlength="160" class="fld" />
            </div>
          </div>

          <fieldset>
            <legend class="lbl">How will you get them?</legend>
            <div class="grid sm:grid-cols-2 gap-3">
              <label v-for="m in methods" :key="m.value" :class="['flex items-start gap-3 border rounded-2xl p-4 cursor-pointer transition-colors', form.method === m.value ? 'border-[#1a237e] bg-indigo-50' : 'border-gray-200 hover:border-gray-300']">
                <input v-model="form.method" type="radio" name="method" :value="m.value" class="mt-1 accent-[#1a237e]" />
                <span>
                  <span class="block text-sm font-bold text-gray-900">{{ m.label }}</span>
                  <span class="block text-xs text-gray-500 mt-0.5">{{ m.sub }}</span>
                </span>
              </label>
            </div>
          </fieldset>

          <div v-if="form.method === 'delivery'" class="grid sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <label for="o-address" class="lbl">Delivery address</label>
              <input id="o-address" v-model="form.address" autocomplete="street-address" maxlength="300" required class="fld" />
            </div>
            <div>
              <label for="o-city" class="lbl">City</label>
              <input id="o-city" v-model="form.city" autocomplete="address-level2" maxlength="80" required class="fld" />
            </div>
            <div>
              <label for="o-state" class="lbl">State</label>
              <input id="o-state" v-model="form.state" autocomplete="address-level1" maxlength="80" required class="fld" />
            </div>
            <div class="sm:col-span-2">
              <label for="o-country" class="lbl">Country</label>
              <input id="o-country" v-model="form.country" autocomplete="country-name" maxlength="80" required class="fld" />
            </div>
          </div>

          <div>
            <label for="o-note" class="lbl">Note <span class="font-normal text-gray-400">(optional)</span></label>
            <textarea id="o-note" v-model="form.note" rows="2" maxlength="500" class="fld" />
          </div>

          <!-- spam trap: hidden from people -->
          <input v-model="form.website" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />

          <div class="flex items-center justify-between border-t border-gray-100 pt-5">
            <span class="text-sm text-gray-500">Total<span v-if="form.method === 'delivery'"> (delivery is extra)</span></span>
            <span class="text-2xl font-extrabold text-gray-900" aria-live="polite">{{ naira(total) }}</span>
          </div>
          <p v-if="err" class="text-red-600 text-sm" role="alert">{{ err }}</p>
          <button :disabled="loading" class="w-full btn-blue disabled:opacity-50">{{ loading ? 'Placing order...' : 'Place order' }}</button>
          <p class="text-xs text-gray-400 text-center">You pay by bank transfer. The account details come next.</p>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
// The two order lines printed on the Apokalupsis flyer
const PHONES = [['+2348160152975', '0816 015 2975'], ['+2348162535885', '0816 253 5885']]
const PhoneLinks = () => PHONES.flatMap(([tel, label], i) => [
  i ? ' or ' : '',
  h('a', { href: `tel:${tel}`, class: 'font-semibold text-[#1a237e] hover:underline whitespace-nowrap' }, label),
])

const ACCOUNT = { bank: 'Sterling Bank', name: 'AOCMI ZION CITY (APOKALUPSIS)', number: '0512611610' }
const methods = [
  { value: 'pickup', label: 'Pick up at church', sub: 'AOCMI Arena, Rayfield, Jos' },
  { value: 'delivery', label: 'Deliver to me', sub: 'We call you to agree the delivery cost' },
]

const { data: settings } = await useFetch('/api/devotional-orders/settings')

const form = reactive({ quantity: 1, fullname: '', phone: '', email: '', method: 'pickup', address: '', city: '', state: '', country: 'Nigeria', note: '', website: '' })
const loading = ref(false)
const err = ref('')
const placed = ref(null)
const top = ref(null)

const naira = (n) => `₦${Number(n || 0).toLocaleString('en-US')}`
const copies = (n) => `${n} ${n === 1 ? 'copy' : 'copies'}`
const total = computed(() => (Number(form.quantity) || 0) * (settings.value?.price || 0))
const bump = (by) => { form.quantity = Math.min(1000, Math.max(1, (Number(form.quantity) || 0) + by)) }

const payRows = computed(() => placed.value ? [
  { label: 'Order number', value: placed.value.reference, copy: placed.value.reference },
  { label: 'Amount', value: naira(placed.value.total) },
  { label: 'Account number', value: ACCOUNT.number, copy: ACCOUNT.number },
  { label: 'Bank', value: ACCOUNT.bank },
  { label: 'Account name', value: ACCOUNT.name },
] : [])

const submit = async () => {
  if (loading.value) return
  loading.value = true
  err.value = ''
  try {
    placed.value = await $fetch('/api/devotional-orders', { method: 'POST', body: { ...form } })
    Object.assign(form, { quantity: 1, note: '' })
    await nextTick()
    top.value?.scrollIntoView({ behavior: 'smooth' })
  } catch (e) {
    const status = e?.statusCode || 0
    err.value = status >= 400 && status < 500 && e?.data?.message
      ? e.data.message
      : `We could not place your order. Please try again, or call ${PHONES[0][1]}.`
  }
  loading.value = false
}

const copied = ref('')
const copy = async (text) => {
  try { await navigator.clipboard.writeText(text) } catch { return }
  copied.value = text
  setTimeout(() => { copied.value = '' }, 2000)
}

useHead({
  title: 'Order the Apokalupsis Devotional | AOCMI Zion City',
  meta: [{ name: 'description', content: 'Order printed copies of the Apokalupsis devotional by Dr. Prince Buma. Pick up in Jos or have them delivered.' }],
})
</script>

<style scoped>
.lbl { display: block; font-size: 0.875rem; font-weight: 600; color: #374151; margin-bottom: 0.375rem; }
.lbl span { font-weight: 400; }
.fld { width: 100%; border: 1px solid #e5e7eb; padding: 0.75rem; border-radius: 0.75rem; font-size: 1rem; outline: none; }
.fld:focus { box-shadow: 0 0 0 2px #1a237e; }
.fld.qty { width: 6rem; text-align: center; font-weight: 700; }
.step { width: 2.75rem; height: 2.75rem; border-radius: 0.75rem; border: 1px solid #e5e7eb; color: #1a237e; }
.step:hover { background: #f9fafb; }
</style>
