/* Official Facebook JS SDK; codes go only to the authenticated Worker. No tokens in this file. */
window.createWhatsAppSettings = function ({ apiFetch, parseApiResponse }) {
  const element = (id) => document.getElementById(id);
  let prepared = null;
  let active = null;
  let connection = null;
  let sdkPromise;
  const notice = (text) => { element('waMessage').textContent = text; };
  const post = async (path, input = {}) => parseApiResponse(await apiFetch(`/api/whatsapp${path}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  }), 'No se pudo completar la solicitud de WhatsApp.');

  function sdk(config) {
    if (!sdkPromise) sdkPromise = new Promise((resolve, reject) => {
      const initialize = () => {
        window.FB.init({ appId: config.appId, version: config.graphVersion, cookie: false, xfbml: false, autoLogAppEvents: false });
        resolve();
      };
      if (window.FB) return initialize();
      const script = document.createElement('script');
      script.src = 'https://connect.facebook.net/es_LA/sdk.js';
      script.async = true;
      script.crossOrigin = 'anonymous';
      script.onload = initialize;
      script.onerror = () => { sdkPromise = null; reject(new Error('No se pudo cargar la conexión oficial con Meta. Revisa tu conexión o bloqueador de contenido.')); };
      document.head.append(script);
    });
    return sdkPromise;
  }

  async function prepare() {
    prepared = null;
    element('waConnect').disabled = true;
    const config = await post('/start');
    await sdk(config);
    prepared = { ...config, preparedAt: Date.now() };
    element('waConnect').disabled = false;
  }

  async function complete(attempt) {
    if (attempt !== active || !attempt.code || !attempt.phoneNumberId || !attempt.wabaId || attempt.submitted) return;
    attempt.submitted = true;
    clearTimeout(attempt.timer);
    notice('Validando tu autorización y el número con Meta…');
    try {
      await post('/complete', { state: attempt.state, code: attempt.code, phoneNumberId: attempt.phoneNumberId, wabaId: attempt.wabaId });
      notice('Tu WhatsApp Business quedó conectado a Iguana.');
    } catch (error) { notice(error.message); }
    finally {
      attempt.code = null;
      if (active === attempt) active = null;
      await load();
    }
  }

  window.addEventListener('message', (event) => {
    if (!active || !['https://www.facebook.com', 'https://web.facebook.com'].includes(event.origin)) return;
    let data = event.data;
    try { if (typeof data === 'string' && data.length < 20000) data = JSON.parse(data); } catch { return; }
    if (data?.type !== 'WA_EMBEDDED_SIGNUP') return;
    if (['FINISH', 'FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING'].includes(data.event)) {
      active.wabaId = data.data?.waba_id;
      active.phoneNumberId = data.data?.phone_number_id;
      void complete(active);
    } else if (['CANCEL', 'ERROR'].includes(data.event)) {
      clearTimeout(active.timer);
      active = null;
      notice('La autorización de Meta no se completó. Puedes volver a conectar.');
      void prepare().catch((error) => notice(error.message));
    }
  });

  element('waConnect').addEventListener('click', () => {
    if (!prepared || active) return;
    if (Date.now() - prepared.preparedAt > 9 * 60000) {
      notice('Estamos renovando la conexión. Vuelve a pulsar Conectar en un momento.');
      void prepare().catch((error) => notice(error.message));
      return;
    }
    const attempt = active = { ...prepared };
    prepared = null;
    element('waConnect').disabled = true;
    notice('Completa la autorización en la ventana oficial de Meta.');
    attempt.timer = setTimeout(() => {
      if (active !== attempt) return;
      active = null;
      attempt.code = null;
      notice('No recibimos una autorización completa. Vuelve a conectar para intentarlo nuevamente.');
      void prepare().catch((error) => notice(error.message));
    }, 120000);
    // FB.login must run directly in the click gesture so browsers allow the popup.
    window.FB.login((response) => {
      if (active !== attempt) return;
      if (!response.authResponse?.code) {
        clearTimeout(attempt.timer);
        active = null;
        notice('Meta no devolvió una autorización. Vuelve a conectar.');
        void prepare().catch((error) => notice(error.message));
        return;
      }
      attempt.code = response.authResponse.code;
      void complete(attempt);
    }, { config_id: attempt.configId, response_type: 'code', override_default_response_type: true, state: attempt.state, extras: attempt.extras });
  });

  async function operation(button, action) {
    button.disabled = true;
    try { await action(); } catch (error) { notice(error.message); }
    finally { button.disabled = false; }
  }

  element('waRefresh').addEventListener('click', (event) => operation(event.currentTarget, async () => {
    if (connection && connection.status !== 'disconnected') await post('/refresh');
    await load();
  }));
  element('waDisconnect').addEventListener('click', (event) => {
    if (!window.confirm('¿Desconectar Iguana? Se pausará la atención automática. Tu número y tu cuenta de WhatsApp Business se conservarán.')) return;
    void operation(event.currentTarget, async () => { await post('/disconnect', { confirm: true }); notice('Iguana quedó desconectada.'); await load(); });
  });
  element('waOwnerVerify').addEventListener('click', (event) => operation(event.currentTarget, async () => {
    const result = await post('/owner-link');
    element('waOwnerLink').href = result.url;
    element('waOwnerLink').hidden = false;
    notice('Abre WhatsApp y envía el mensaje preparado desde tu número de propietario. El enlace vence en 10 minutos.');
  }));
  element('waOwnerRevoke').addEventListener('click', (event) => {
    if (!window.confirm('¿Revocar el acceso de tu WhatsApp al asistente de administración de este negocio?')) return;
    void operation(event.currentTarget, async () => { await post('/owner-revoke', { confirm: true }); await load(); });
  });

  async function load() {
    try {
      const result = await parseApiResponse(await apiFetch('/api/whatsapp'), 'No se pudo consultar tu conexión.');
      connection = result.connection;
      const labels = { connected: 'Conectado', connecting: 'Conexión pendiente', disconnected: 'Desconectado', error: 'Requiere atención' };
      element('waStatus').textContent = labels[connection?.status] || 'Desconectado';
      element('waStatus').dataset.connected = String(connection?.status === 'connected');
      element('waNumber').textContent = connection?.display_phone_number ? `Número vinculado: ${connection.display_phone_number}` : 'Conecta el número que ya utilizas en WhatsApp Business.';
      element('waDisconnect').hidden = !connection || connection.status === 'disconnected';
      element('waConnect').textContent = connection ? 'Reconectar WhatsApp Business' : 'Conectar WhatsApp Business';
      element('waProblems').textContent = result.problems?.join(' ') || (connection?.error_code ? 'La conexión necesita revisión. Actualiza el estado o vuelve a autorizar con Meta.' : 'La conexión se realiza mediante la autorización oficial de Meta.');
      const sync = connection?.sync_status ? JSON.parse(connection.sync_status) : {};
      element('waSync').textContent = Object.values(sync).some((item) => ['error', 'requesting'].includes(item.state))
        ? 'La sincronización del historial anterior necesita revisión. Tus conversaciones siguen disponibles en WhatsApp Business.'
        : sync.history?.state === 'requested' ? 'Meta está preparando la sincronización del historial que autorizaste compartir.' : '';
      element('waOwners').textContent = result.owners?.length ? `WhatsApp verificado: ${result.owners.map((owner) => `+${owner.wa_id}`).join(', ')}` : 'Tu WhatsApp de propietario todavía no está verificado.';
      element('waOwnerRevoke').hidden = !result.owners?.length;
      if (result.owners?.length) { element('waOwnerLink').hidden = true; element('waOwnerLink').removeAttribute('href'); }
      const data = await parseApiResponse(await apiFetch('/api/whatsapp/conversations'), 'No se pudieron consultar las conversaciones.');
      const list = element('waConversations');
      list.replaceChildren();
      if (!data.conversations?.length) list.textContent = 'Las conversaciones aparecerán aquí cuando tus clientes escriban.';
      for (const conversation of data.conversations || []) {
        const row = document.createElement('div');
        row.className = 'whatsapp-conversation';
        const label = document.createElement('span');
        label.textContent = `+${conversation.customer_wa_id} · ${conversation.mode === 'human' ? 'Atención personal' : 'Atiende Iguana'}`;
        const button = document.createElement('button');
        button.className = 'text-button';
        button.type = 'button';
        button.textContent = conversation.mode === 'human' ? 'Devolver a Iguana' : 'Pausar IA';
        button.disabled = connection?.status !== 'connected';
        button.addEventListener('click', () => {
          const mode = conversation.mode === 'human' ? 'ai' : 'human';
          if (!window.confirm(mode === 'ai' ? '¿Permitir que Iguana responda a los próximos mensajes de este cliente?' : '¿Pausar Iguana para atender personalmente a este cliente?')) return;
          void operation(button, async () => {
            await post(`/conversations/${conversation.customer_wa_id}/mode`, { mode, revision: conversation.revision, confirm: true });
            await load();
          });
        });
        row.append(label, button);
        list.append(row);
      }
      if (!active && !result.problems?.length) await prepare();
      else element('waConnect').disabled = true;
    } catch (error) { notice(error.message); element('waConnect').disabled = true; }
  }
  return { load };
};
