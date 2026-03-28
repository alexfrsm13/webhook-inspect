import { faker } from '@faker-js/faker'
import { db } from '@/db'
import { webhooks } from '@/db/schema'

type WebhookSeed = typeof webhooks.$inferInsert

const STRIPE_WEBHOOK_SIGNING_SECRET = `whsec_${faker.string.alphanumeric(32)}`

const STRIPE_EVENT_TYPES = [
  'payment_intent.created',
  'payment_intent.succeeded',
  'payment_intent.payment_failed',
  'payment_intent.canceled',
  'payment_intent.requires_action',
  'charge.succeeded',
  'charge.failed',
  'charge.refunded',
  'charge.dispute.created',
  'charge.dispute.closed',
  'checkout.session.completed',
  'checkout.session.expired',
  'checkout.session.async_payment_succeeded',
  'customer.created',
  'customer.updated',
  'customer.deleted',
  'customer.subscription.created',
  'customer.subscription.updated',
  'customer.subscription.deleted',
  'customer.subscription.trial_will_end',
  'customer.subscription.paused',
  'customer.subscription.resumed',
  'invoice.created',
  'invoice.finalized',
  'invoice.paid',
  'invoice.payment_failed',
  'invoice.payment_action_required',
  'invoice.upcoming',
  'invoice.voided',
  'invoice.marked_uncollectible',
  'product.created',
  'product.updated',
  'price.created',
  'price.updated',
  'payout.created',
  'payout.paid',
  'payout.failed',
  'transfer.created',
  'transfer.reversed',
  'refund.created',
  'refund.updated',
] as const

type StripeEventType = (typeof STRIPE_EVENT_TYPES)[number]

// ---------------------------------------------------------------------------
// Stripe payload builders
// ---------------------------------------------------------------------------

function stripeId(prefix: string): string {
  return `${prefix}_${faker.string.alphanumeric(24)}`
}

function buildPaymentIntentPayload(eventType: StripeEventType) {
  const amount = faker.number.int({ min: 500, max: 999900 })
  const currency = faker.helpers.arrayElement(['usd', 'brl', 'eur', 'gbp'])
  const status = eventType.includes('succeeded')
    ? 'succeeded'
    : eventType.includes('failed')
      ? 'requires_payment_method'
      : eventType.includes('canceled')
        ? 'canceled'
        : 'requires_confirmation'

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('pi'),
        object: 'payment_intent',
        amount,
        amount_received: status === 'succeeded' ? amount : 0,
        currency,
        status,
        description: faker.commerce.productDescription(),
        customer: stripeId('cus'),
        payment_method: stripeId('pm'),
        metadata: { order_id: faker.string.uuid() },
        created: Math.floor(Date.now() / 1000),
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: faker.number.int({ min: 1, max: 5 }),
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildChargePayload(eventType: StripeEventType) {
  const amount = faker.number.int({ min: 500, max: 500000 })
  const currency = faker.helpers.arrayElement(['usd', 'brl', 'eur'])
  const paid =
    eventType === 'charge.succeeded' || eventType === 'charge.refunded'

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('ch'),
        object: 'charge',
        amount,
        amount_refunded: eventType === 'charge.refunded' ? amount : 0,
        currency,
        paid,
        status: paid ? 'succeeded' : 'failed',
        description: faker.commerce.productName(),
        customer: stripeId('cus'),
        payment_intent: stripeId('pi'),
        payment_method: stripeId('pm'),
        receipt_email: faker.internet.email(),
        receipt_url: faker.internet.url(),
        billing_details: {
          name: faker.person.fullName(),
          email: faker.internet.email(),
          phone: faker.phone.number(),
          address: {
            city: faker.location.city(),
            country: faker.helpers.arrayElement(['US', 'BR', 'DE', 'GB']),
            line1: faker.location.streetAddress(),
            postal_code: faker.location.zipCode(),
            state: faker.location.state({ abbreviated: true }),
          },
        },
        metadata: {},
        created: Math.floor(Date.now() / 1000),
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: faker.number.int({ min: 1, max: 3 }),
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildCheckoutSessionPayload(eventType: StripeEventType) {
  const amount = faker.number.int({ min: 1000, max: 800000 })
  const currency = faker.helpers.arrayElement(['usd', 'brl', 'eur'])

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('cs'),
        object: 'checkout.session',
        amount_total: amount,
        currency,
        customer: stripeId('cus'),
        customer_email: faker.internet.email(),
        mode: faker.helpers.arrayElement(['payment', 'subscription']),
        payment_intent: stripeId('pi'),
        payment_status: eventType.includes('completed') ? 'paid' : 'unpaid',
        status: eventType.includes('completed') ? 'complete' : 'expired',
        success_url: `${faker.internet.url()}/success`,
        cancel_url: `${faker.internet.url()}/cancel`,
        url: eventType.includes('expired') ? null : faker.internet.url(),
        metadata: {
          plan: faker.helpers.arrayElement(['starter', 'pro', 'enterprise']),
        },
        created: Math.floor(Date.now() / 1000),
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: faker.number.int({ min: 1, max: 4 }),
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildCustomerPayload(eventType: StripeEventType) {
  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('cus'),
        object: 'customer',
        name: faker.person.fullName(),
        email: faker.internet.email(),
        phone: faker.phone.number(),
        description: faker.company.name(),
        address: {
          city: faker.location.city(),
          country: faker.helpers.arrayElement(['US', 'BR', 'DE', 'GB', 'FR']),
          line1: faker.location.streetAddress(),
          postal_code: faker.location.zipCode(),
          state: faker.location.state({ abbreviated: true }),
        },
        balance: 0,
        currency: faker.helpers.arrayElement(['usd', 'brl', 'eur']),
        default_source: null,
        delinquent: false,
        metadata: {},
        created: Math.floor(Date.now() / 1000),
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: 1,
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildSubscriptionPayload(eventType: StripeEventType) {
  const now = Math.floor(Date.now() / 1000)
  const status = eventType.includes('deleted')
    ? 'canceled'
    : eventType.includes('paused')
      ? 'paused'
      : eventType.includes('trial_will_end')
        ? 'trialing'
        : 'active'

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: now,
    type: eventType,
    data: {
      object: {
        id: stripeId('sub'),
        object: 'subscription',
        customer: stripeId('cus'),
        status,
        current_period_start: now - 30 * 86400,
        current_period_end: now,
        cancel_at_period_end: eventType.includes('deleted'),
        canceled_at: eventType.includes('deleted') ? now : null,
        trial_start: status === 'trialing' ? now - 14 * 86400 : null,
        trial_end: status === 'trialing' ? now + 3 * 86400 : null,
        items: {
          object: 'list',
          data: [
            {
              id: stripeId('si'),
              object: 'subscription_item',
              price: {
                id: stripeId('price'),
                object: 'price',
                unit_amount: faker.number.int({ min: 900, max: 49900 }),
                currency: faker.helpers.arrayElement(['usd', 'brl', 'eur']),
                recurring: {
                  interval: faker.helpers.arrayElement(['month', 'year']),
                  interval_count: 1,
                },
                product: stripeId('prod'),
              },
              quantity: 1,
            },
          ],
        },
        default_payment_method: stripeId('pm'),
        latest_invoice: stripeId('in'),
        metadata: {
          plan_name: faker.helpers.arrayElement([
            'Starter',
            'Professional',
            'Enterprise',
            'Teams',
          ]),
        },
        created: now - 90 * 86400,
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: faker.number.int({ min: 1, max: 3 }),
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildInvoicePayload(eventType: StripeEventType) {
  const amount = faker.number.int({ min: 900, max: 199900 })
  const currency = faker.helpers.arrayElement(['usd', 'brl', 'eur'])
  const paid = eventType === 'invoice.paid'

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('in'),
        object: 'invoice',
        account_country: faker.helpers.arrayElement(['US', 'BR', 'DE']),
        amount_due: amount,
        amount_paid: paid ? amount : 0,
        amount_remaining: paid ? 0 : amount,
        currency,
        customer: stripeId('cus'),
        customer_email: faker.internet.email(),
        customer_name: faker.person.fullName(),
        description: null,
        hosted_invoice_url: faker.internet.url(),
        invoice_pdf: `${faker.internet.url()}/invoice.pdf`,
        number: `INV-${faker.string.numeric(8)}`,
        paid,
        payment_intent: stripeId('pi'),
        status: paid
          ? 'paid'
          : eventType.includes('voided')
            ? 'void'
            : eventType.includes('uncollectible')
              ? 'uncollectible'
              : 'open',
        subscription: stripeId('sub'),
        total: amount,
        lines: {
          object: 'list',
          data: [
            {
              id: stripeId('il'),
              object: 'line_item',
              amount,
              currency,
              description: `${faker.helpers.arrayElement(['Pro', 'Enterprise', 'Teams'])} Plan – ${faker.date.month()}`,
              price: {
                id: stripeId('price'),
                unit_amount: amount,
                currency,
                recurring: {
                  interval: faker.helpers.arrayElement(['month', 'year']),
                  interval_count: 1,
                },
              },
              quantity: 1,
            },
          ],
        },
        metadata: {},
        created: Math.floor(Date.now() / 1000),
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: faker.number.int({ min: 1, max: 3 }),
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildProductOrPricePayload(eventType: StripeEventType) {
  const isPrice = eventType.startsWith('price.')

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: isPrice
        ? {
            id: stripeId('price'),
            object: 'price',
            active: true,
            currency: faker.helpers.arrayElement(['usd', 'brl', 'eur']),
            unit_amount: faker.number.int({ min: 500, max: 99900 }),
            product: stripeId('prod'),
            recurring: {
              interval: faker.helpers.arrayElement(['month', 'year']),
              interval_count: 1,
            },
            type: 'recurring',
            metadata: {},
            created: Math.floor(Date.now() / 1000),
            livemode: false,
          }
        : {
            id: stripeId('prod'),
            object: 'product',
            active: true,
            name: faker.commerce.productName(),
            description: faker.commerce.productDescription(),
            images: [faker.image.url()],
            default_price: stripeId('price'),
            metadata: {
              tier: faker.helpers.arrayElement([
                'free',
                'basic',
                'pro',
                'enterprise',
              ]),
            },
            created: Math.floor(Date.now() / 1000),
            livemode: false,
          },
    },
    livemode: false,
    pending_webhooks: 1,
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildPayoutPayload(eventType: StripeEventType) {
  const amount = faker.number.int({ min: 10000, max: 5000000 })
  const currency = faker.helpers.arrayElement(['usd', 'brl', 'eur'])

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('po'),
        object: 'payout',
        amount,
        currency,
        arrival_date: Math.floor(Date.now() / 1000) + 2 * 86400,
        status: eventType.includes('failed')
          ? 'failed'
          : eventType.includes('paid')
            ? 'paid'
            : 'pending',
        method: 'standard',
        type: 'bank_account',
        description: `STRIPE PAYOUT`,
        destination: stripeId('ba'),
        metadata: {},
        created: Math.floor(Date.now() / 1000),
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: 1,
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildTransferPayload(eventType: StripeEventType) {
  const amount = faker.number.int({ min: 1000, max: 1000000 })
  const currency = faker.helpers.arrayElement(['usd', 'brl', 'eur'])

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('tr'),
        object: 'transfer',
        amount,
        currency,
        description: faker.company.name(),
        destination: stripeId('acct'),
        reversed: eventType.includes('reversed'),
        metadata: {},
        created: Math.floor(Date.now() / 1000),
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: 1,
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildRefundPayload(eventType: StripeEventType) {
  const amount = faker.number.int({ min: 500, max: 200000 })
  const currency = faker.helpers.arrayElement(['usd', 'brl', 'eur'])

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('re'),
        object: 'refund',
        amount,
        currency,
        charge: stripeId('ch'),
        payment_intent: stripeId('pi'),
        reason: faker.helpers.arrayElement([
          'requested_by_customer',
          'duplicate',
          'fraudulent',
          null,
        ]),
        status: 'succeeded',
        metadata: {},
        created: Math.floor(Date.now() / 1000),
      },
    },
    livemode: false,
    pending_webhooks: 1,
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

function buildDisputePayload(eventType: StripeEventType) {
  const amount = faker.number.int({ min: 1000, max: 300000 })
  const currency = faker.helpers.arrayElement(['usd', 'brl', 'eur'])

  return {
    id: stripeId('evt'),
    object: 'event',
    api_version: '2024-12-18.acacia',
    created: Math.floor(Date.now() / 1000),
    type: eventType,
    data: {
      object: {
        id: stripeId('dp'),
        object: 'dispute',
        amount,
        currency,
        charge: stripeId('ch'),
        payment_intent: stripeId('pi'),
        reason: faker.helpers.arrayElement([
          'fraudulent',
          'product_not_received',
          'product_unacceptable',
          'subscription_canceled',
          'unrecognized',
        ]),
        status: eventType.includes('closed')
          ? faker.helpers.arrayElement(['won', 'lost'])
          : 'needs_response',
        evidence_details: {
          due_by: Math.floor(Date.now() / 1000) + 21 * 86400,
          has_evidence: false,
          submission_count: 0,
        },
        metadata: {},
        created: Math.floor(Date.now() / 1000),
        livemode: false,
      },
    },
    livemode: false,
    pending_webhooks: 1,
    request: { id: stripeId('req'), idempotency_key: faker.string.uuid() },
  }
}

// ---------------------------------------------------------------------------
// Payload dispatcher
// ---------------------------------------------------------------------------

function buildPayloadForEvent(eventType: StripeEventType): object {
  if (eventType.startsWith('payment_intent.'))
    return buildPaymentIntentPayload(eventType)
  if (eventType.startsWith('charge.dispute.'))
    return buildDisputePayload(eventType)
  if (eventType.startsWith('charge.')) return buildChargePayload(eventType)
  if (eventType.startsWith('checkout.session.'))
    return buildCheckoutSessionPayload(eventType)
  if (eventType.startsWith('customer.subscription.'))
    return buildSubscriptionPayload(eventType)
  if (eventType.startsWith('customer.')) return buildCustomerPayload(eventType)
  if (eventType.startsWith('invoice.')) return buildInvoicePayload(eventType)
  if (eventType.startsWith('product.') || eventType.startsWith('price.'))
    return buildProductOrPricePayload(eventType)
  if (eventType.startsWith('payout.')) return buildPayoutPayload(eventType)
  if (eventType.startsWith('transfer.')) return buildTransferPayload(eventType)
  if (eventType.startsWith('refund.')) return buildRefundPayload(eventType)

  return buildPaymentIntentPayload(eventType)
}

// ---------------------------------------------------------------------------
// Stripe-like headers
// ---------------------------------------------------------------------------

function buildStripeHeaders() {
  const timestamp = Math.floor(Date.now() / 1000)

  return {
    'content-type': 'application/json',
    'stripe-signature': `t=${timestamp},v1=${faker.string.hexadecimal({ length: 64, prefix: '' }).toLowerCase()}`,
    'user-agent': 'Stripe/1.0 (+https://stripe.com/docs/webhooks)',
    accept: '*/*',
    'cache-control': 'no-cache',
    connection: 'close',
    host: 'api.webhook-inspect.local',
    'stripe-webhook-secret': STRIPE_WEBHOOK_SIGNING_SECRET,
    'idempotency-key': faker.string.uuid(),
    'x-request-id': stripeId('req'),
  }
}

// ---------------------------------------------------------------------------
// Generate seed data
// ---------------------------------------------------------------------------

function generateWebhooks(count: number): WebhookSeed[] {
  const records: WebhookSeed[] = []

  for (let i = 0; i < count; i++) {
    const eventType = faker.helpers.arrayElement(STRIPE_EVENT_TYPES)
    const payload = buildPayloadForEvent(eventType)
    const body = JSON.stringify(payload, null, 2)
    const headers = buildStripeHeaders()

    const createdAt = faker.date.recent({ days: 30 })

    records.push({
      method: 'POST',
      pathname: `/webhooks/stripe`,
      ip: faker.internet.ipv4(),
      statusCode: faker.helpers.weightedArrayElement([
        { value: 200, weight: 85 },
        { value: 500, weight: 8 },
        { value: 408, weight: 4 },
        { value: 502, weight: 3 },
      ]),
      contentType: 'application/json',
      contentLength: Buffer.byteLength(body),
      queryParams: {},
      headers,
      body,
      createdAt,
    })
  }

  // Sort by date to simulate a natural timeline
  records.sort(
    (a, b) => (a.createdAt as Date).getTime() - (b.createdAt as Date).getTime(),
  )

  return records
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function seed() {
  console.log('🌱 Starting database seed...')
  console.log('📦 Generating 60 Stripe webhook events...\n')

  const data = generateWebhooks(60)

  const result = await db
    .insert(webhooks)
    .values(data)
    .returning({ id: webhooks.id })

  console.log(`✅ Successfully inserted ${result.length} webhook records!\n`)

  const eventSummary = data.reduce(
    (acc, record) => {
      const parsed = JSON.parse(record.body as string)
      const type = parsed.type as string
      acc[type] = (acc[type] || 0) + 1
      return acc
    },
    {} as Record<string, number>,
  )

  console.log('📊 Event distribution:')
  for (const [type, count] of Object.entries(eventSummary).sort((a, b) =>
    a[0].localeCompare(b[0]),
  )) {
    console.log(`   ${type}: ${count}`)
  }

  process.exit(0)
}

seed().catch((error) => {
  console.error('❌ Seed failed:', error)
  process.exit(1)
})
