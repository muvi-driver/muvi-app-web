import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/index';
import { useTranslation } from '@/lib/index';

export default function Settings(){
  const { t } = useTranslation();
  const { data, isLoading, isError } = useQuery({ queryKey: ['admin-settings'], queryFn: api.adminGetSettings });
  const [health, setHealth] = useState<any | null>(null);
  const [hLoading, setHLoading] = useState(false);
  const [topic, setTopic] = useState('user-TEST');
  const [token, setToken] = useState('');
  const [title, setTitle] = useState('Test');
  const [body, setBody] = useState('Hola desde Muvi');
  const [fLoading, setFLoading] = useState<'topic'|'token'|null>(null);
  const [fMsg, setFMsg] = useState<string>('');
  return (
    <div>
      <h1 className="text-2xl font-semibold mb-4">{t('admin.settings.title') || 'Configuración'}</h1>
      {isLoading && <div className="text-brand-secondary">{t('admin.settings.loading') || 'Cargando configuración...'}</div>}
      {isError && <div className="text-red-400">{t('admin.settings.error') || 'Error al cargar configuración'}</div>}
      {data && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-brand-surface rounded-lg">
            <div className="text-sm text-brand-secondary">{t('admin.settings.fields.timezone') || 'Zona horaria'}</div>
            <div className="text-lg">{data.timezone}</div>
          </div>
          <div className="p-4 bg-brand-surface rounded-lg">
            <div className="text-sm text-brand-secondary">{t('admin.settings.fields.publicUrl') || 'Public URL'}</div>
            <div className="text-lg">{data.publicUrl || '-'}</div>
          </div>
          <div className="p-4 bg-brand-surface rounded-lg">
            <div className="text-sm text-brand-secondary">{t('admin.settings.fields.mpPublicKey') || 'Mercado Pago Public Key'}</div>
            <div className="text-lg">{data.mpPublicKey || '-'}</div>
          </div>
          <div className="p-4 bg-brand-surface rounded-lg">
            <div className="text-sm text-brand-secondary">{t('admin.settings.fields.mpWebhook') || 'Webhook MP'}</div>
            <div className="text-lg">{data.mpWebhookUrl || '-'}</div>
          </div>
          <div className="p-4 bg-brand-surface rounded-lg">
            <div className="text-sm text-brand-secondary">{t('admin.settings.fields.ors') || 'OpenRouteService'}</div>
            <div className="text-lg">{data.orsEnabled ? (t('admin.settings.values.enabled') || 'Habilitado') : (t('admin.settings.values.disabled') || 'Deshabilitado')}</div>
          </div>
          <div className="p-4 bg-brand-surface rounded-lg">
            <div className="text-sm text-brand-secondary">{t('admin.settings.fields.fcm') || 'FCM'}</div>
            <div className="text-lg">{data.fcmConfigured ? (t('admin.settings.values.configured') || 'Configurado') : (t('admin.settings.values.notConfigured') || 'No configurado')}</div>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 bg-brand-surface rounded-lg border border-gray-800">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-semibold">{t('admin.settings.tests.health') || 'Salud'}</h2>
            <button
              className="px-3 py-1.5 rounded bg-brand-accent text-brand-dark font-semibold disabled:opacity-50"
              onClick={async () => {
                try { setHLoading(true); const h = await api.adminHealth(); setHealth(h as any); }
                catch { setHealth({ error: true }); }
                finally { setHLoading(false); }
              }}
              disabled={hLoading}
            >{hLoading ? (t('admin.settings.tests.loading') || 'Cargando...') : (t('admin.settings.tests.viewHealth') || 'Ver Health')}</button>
          </div>
          {health && (
            <div className="text-sm space-y-1 text-brand-secondary">
              <div>{t('admin.settings.tests.healthFields.mpEnabled') || 'mpHabilitado'}: <span className="text-brand-light font-mono">{String((health as any).mpEnabled)}</span></div>
              <div>{t('admin.settings.tests.healthFields.publicUrl') || 'publicUrl'}: <span className="text-brand-light font-mono">{String((health as any).publicUrl || '-')}</span></div>
              <div>{t('admin.settings.tests.healthFields.webhookUrl') || 'webhookUrl'}: <span className="text-brand-light font-mono">{String((health as any).webhookUrl || '-')}</span></div>
              <div>{t('admin.settings.tests.healthFields.fcmConfigured') || 'fcmConfigurado'}: <span className="text-brand-light font-mono">{String((health as any).fcmConfigured)}</span></div>
            </div>
          )}
        </div>

        <div className="p-4 bg-brand-surface rounded-lg border border-gray-800">
          <h2 className="font-semibold mb-3">{t('admin.settings.tests.fcmTests') || 'Pruebas FCM'}</h2>
          <div className="grid grid-cols-1 gap-2">
            <input className="px-3 py-2 rounded bg-brand-surface-light text-brand-light border border-gray-700 outline-none" placeholder={t('admin.settings.tests.title') || 'Título'} value={title} onChange={e => setTitle(e.target.value)} />
            <input className="px-3 py-2 rounded bg-brand-surface-light text-brand-light border border-gray-700 outline-none" placeholder={t('admin.settings.tests.body') || 'Cuerpo'} value={body} onChange={e => setBody(e.target.value)} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input className="px-3 py-2 rounded bg-brand-surface-light text-brand-light border border-gray-700 outline-none" placeholder={t('admin.settings.tests.topicPlaceholder') || 'Topic (p.ej. user-<id>)'} value={topic} onChange={e => setTopic(e.target.value)} />
              <button
                className="px-3 py-2 rounded bg-brand-accent text-brand-dark font-semibold disabled:opacity-50"
                onClick={async () => {
                  try { setFLoading('topic'); setFMsg(''); await api.adminFcmTestTopic(topic, title, body); setFMsg(t('admin.settings.tests.sentToTopic') || 'Enviado a topic.'); }
                  catch { setFMsg(t('admin.settings.tests.errorTopic') || 'Error enviando a topic.'); }
                  finally { setFLoading(null); }
                }}
                disabled={fLoading !== null}
              >{fLoading === 'topic' ? (t('admin.settings.tests.sending') || 'Enviando...') : (t('admin.settings.tests.sendToTopic') || 'Enviar a Topic')}</button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              <input className="px-3 py-2 rounded bg-brand-surface-light text-brand-light border border-gray-700 outline-none" placeholder={t('admin.settings.tests.tokenPlaceholder') || 'Token (FCM)'} value={token} onChange={e => setToken(e.target.value)} />
              <button
                className="px-3 py-2 rounded bg-brand-accent text-brand-dark font-semibold disabled:opacity-50"
                onClick={async () => {
                  try { setFLoading('token'); setFMsg(''); await api.adminFcmTestToken(token, title, body); setFMsg(t('admin.settings.tests.sentToToken') || 'Enviado a token.'); }
                  catch { setFMsg(t('admin.settings.tests.errorToken') || 'Error enviando a token.'); }
                  finally { setFLoading(null); }
                }}
                disabled={fLoading !== null || !token}
              >{fLoading === 'token' ? (t('admin.settings.tests.sending') || 'Enviando...') : (t('admin.settings.tests.sendToToken') || 'Enviar a Token')}</button>
            </div>
            {fMsg && <div className="text-sm text-brand-secondary">{fMsg}</div>}
          </div>
        </div>
      </div>
    </div>
  );
}
