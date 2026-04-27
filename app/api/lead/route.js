import nodemailer from 'nodemailer';

const LEAD_EMAIL = process.env.LEAD_EMAIL  || 'hello@rgautomotive.ch';
const GMAIL_USER = process.env.GMAIL_USER  || '';
const GMAIL_PASS = process.env.GMAIL_PASS  || '';

function makeTransporter() {
  return nodemailer.createTransport({
    host:   'smtp.gmail.com',
    port:   587,
    secure: false,
    auth:   { user: GMAIL_USER, pass: GMAIL_PASS },
  });
}

function formatLeadEmail(lead) {
  const now = new Date().toLocaleString('fr-CH', { timeZone: 'Europe/Zurich' });
  const source = lead.source || 'Inconnu';

  // ── Formulaire dépôt-vente ────────────────────────────────────────────────
  if (source.includes('formulaire') || lead.marque) {
    return {
      subject: `🚗 Nouvelle demande dépôt-vente — ${lead.marque || ''} ${lead.modele || ''} (${now})`,
      text: `\
NOUVELLE DEMANDE DÉPÔT-VENTE — RG AUTOMOTIVE
${'='.repeat(52)}
Date         : ${now}
Source       : ${source}

CONTACT
-------
Nom          : ${lead.prenom || ''} ${lead.nom || ''}
Mobile       : ${lead.mobile || 'Non précisé'}
Email        : ${lead.email  || 'Non précisé'}

VÉHICULE
--------
Marque       : ${lead.marque       || 'Non précisé'}
Modèle       : ${lead.modele       || 'Non précisé'}
Mise en circ.: ${lead.annee        || 'Non précisé'}
Kilométrage  : ${lead.km           || 'Non précisé'} km
Transmission : ${lead.transmission || 'Non précisé'}
Carburant    : ${lead.carburant    || 'Non précisé'}
Leasing      : ${lead.leasing      || 'Non précisé'}
Frais        : ${lead.frais        || 'Non précisé'}

REMARQUES
---------
${lead.remarques || '—'}

ACTION REQUISE
--------------
Rappeler ${lead.prenom || ''} ${lead.nom || ''} au ${lead.mobile || '?'} dans les 2 heures.

--
Envoyé automatiquement par le formulaire rgautomotive.ch/depot-vente
`,
    };
  }

  // ── Handoff widget chat ───────────────────────────────────────────────────
  return {
    subject: `🔔 Lead chaud RG Automotive — ${lead.vehicle || 'N/A'} (${now})`,
    text: `\
NOUVEAU LEAD CHAUD — RG AUTOMOTIVE
${'='.repeat(52)}
Date         : ${now}

INFORMATIONS
------------
Véhicule     : ${lead.vehicle || 'Non précisé'}
Nom prospect : ${lead.name   || 'Non précisé'}
Téléphone    : ${lead.phone  || 'Non précisé'}
Prix annonce : ${lead.price  || 'Non précisé'}

ACTION REQUISE
--------------
Recontacter dans les prochaines heures par téléphone ou WhatsApp.

TRANSCRIPT
----------
${lead.transcript || '—'}

--
Envoyé automatiquement par le widget chat RG Automotive.
`,
  };
}

export async function OPTIONS() {
  return new Response(null, { status: 204 });
}

export async function POST(request) {
  try {
    const lead = await request.json();

    if (!lead || typeof lead !== 'object') {
      return Response.json({ error: 'Body JSON invalide' }, { status: 400 });
    }

    if (!GMAIL_USER || !GMAIL_PASS) {
      console.warn('[/api/lead] GMAIL_USER / GMAIL_PASS non configurés — email non envoyé.');
      return Response.json(
        { status: 'ok', email: false, warning: 'SMTP non configuré' },
        { status: 200, headers: { 'Access-Control-Allow-Origin': '*' } }
      );
    }

    const { subject, text } = formatLeadEmail(lead);
    const transporter = makeTransporter();

    await transporter.sendMail({
      from:    `"RG Automotive Bot" <${GMAIL_USER}>`,
      to:      LEAD_EMAIL,
      subject,
      text,
    });

    console.info(`[/api/lead] Email envoyé → ${LEAD_EMAIL} | ${subject}`);

    return Response.json(
      { status: 'ok', email: true },
      { headers: { 'Access-Control-Allow-Origin': '*' } }
    );

  } catch (err) {
    console.error('[/api/lead] Erreur :', err.message);
    return Response.json(
      { error: err.message },
      { status: 500, headers: { 'Access-Control-Allow-Origin': '*' } }
    );
  }
}
