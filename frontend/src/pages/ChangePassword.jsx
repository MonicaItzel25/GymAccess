// pages/ChangePassword.jsx
// Cambio de la contraseña propia para cualquier rol (Sprint 6, US-S6-08). El
// backend vuelve a validar la contraseña actual y la política. ES Modules (JSX).

import { useState } from 'react';
import { api } from '../services/api';

const EMPTY = { current: '', next: '', confirmation: '' };
const FIELDS = [
  { name: 'current', label: 'Contraseña actual', autoComplete: 'current-password' },
  { name: 'next', label: 'Contraseña nueva', autoComplete: 'new-password' },
  { name: 'confirmation', label: 'Repite la contraseña nueva', autoComplete: 'new-password' },
];

export default function ChangePassword() {
  const [form, setForm] = useState(EMPTY);
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSuccess('');
    if (form.next !== form.confirmation) {
      setError('Las contraseñas nuevas no coinciden.');
      return;
    }
    setSaving(true);
    try {
      await api.changePassword(form.current, form.next);
      setForm(EMPTY);
      setSuccess('Tu contraseña se actualizó. Úsala la próxima vez que inicies sesión.');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="tarjeta">
      <h1>Cambiar contraseña</h1>
      <p className="subtitulo">
        Usa al menos 8 caracteres, con una letra mayúscula y un número.
      </p>
      {error && <div className="mensaje mensaje-error" role="alert">{error}</div>}
      {success && <div className="mensaje mensaje-exito" role="status">{success}</div>}

      <form onSubmit={handleSubmit}>
        <div className="fila">
          {FIELDS.map((field) => (
            <div className="campo" key={field.name}>
              <label className="etiqueta" htmlFor={field.name}>{field.label}</label>
              <input
                id={field.name}
                type={visible ? 'text' : 'password'}
                autoComplete={field.autoComplete}
                value={form[field.name]}
                onChange={(e) => setForm({ ...form, [field.name]: e.target.value })}
                required
                minLength={field.name === 'current' ? undefined : 8}
                maxLength={72}
              />
            </div>
          ))}
        </div>
        <p>
          <label>
            <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />
            {' '}Mostrar contraseñas
          </label>
        </p>
        <button type="submit" disabled={saving}>
          {saving ? 'Guardando…' : 'Cambiar contraseña'}
        </button>
      </form>
    </section>
  );
}
