const URL_GOOGLE_SCRIPT = 'https://script.google.com/macros/s/AKfycbyM8eCuLyO0eDamk58hDXeKzXrNuOZWj8bX8Z0NiyzfhZ5IfHXuiPbuigfBT7BsDwqeMQ/exec';

document.getElementById('formularioCredenciales').addEventListener('submit', function(e) {
  e.preventDefault();

  const btn = document.getElementById('btnEnviar');
  const form = e.target;
  const fileInput = form.querySelector('input[type="file"]');
  const file = fileInput ? fileInput.files[0] : null;

  // Validación rápida en cliente: si falla, no registra y no muestra alerta
  const correo = form.correo.value.trim();
  const razonSocial = form.razon_social.value.trim();
  const tipoDocumento = form.tipo_documento.value.trim();
  const numeroDocumento = form.numero_documento.value.replace(/\D/g, '').trim();
  const lugarExpedicion = form.lugar_expedicion.value.trim();
  const nombreCompleto = form.nombre_completo.value.trim();
  const cargo = form.cargo.value.trim();

  if (
    !correo ||
    !razonSocial ||
    !tipoDocumento ||
    !numeroDocumento ||
    !lugarExpedicion ||
    !nombreCompleto ||
    !cargo ||
    !file ||
    !file.type.startsWith('image/') ||
    file.size > 10 * 1024 * 1024
  ) {
    return;
  }

  btn.disabled = true;
  btn.textContent = 'Enviando...';

  const reader = new FileReader();
  reader.onload = function(event) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      const MAX_SIZE = 400;
      let width = img.width;
      let height = img.height;

      if (width > height && width > MAX_SIZE) {
        height *= MAX_SIZE / width;
        width = MAX_SIZE;
      } else if (height > MAX_SIZE) {
        width *= MAX_SIZE / height;
        height = MAX_SIZE;
      }

      canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');

            // 👇 Fondo blanco para que los PNG transparentes no salgan con fondo negro en JPEG
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, width, height);

            ctx.drawImage(img, 0, 0, width, height);

            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);

      const payload = {
        correo: correo,
        razon_social: razonSocial,
        tipo_documento: tipoDocumento,
        numero_documento: numeroDocumento,
        lugar_expedicion: lugarExpedicion,
        nombre_completo: nombreCompleto,
        cargo: cargo,
        firma_base64: compressedBase64,
        firma_nombre: file.name.replace(/\.[^/.]+$/, '') + '.jpg'
      };

      fetch(URL_GOOGLE_SCRIPT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      })
        .then(res => res.json())
        .then(data => {
          if (data.result === 'success') {
            window.location.href = 'exito.html';
            return;
          }
          // Si falla validación en backend: no registra y no muestra alerta
          btn.disabled = false;
          btn.textContent = 'Enviar';
        })
        .catch(() => {
          btn.disabled = false;
          btn.textContent = 'Enviar';
        });
    };

    img.onerror = function() {
      btn.disabled = false;
      btn.textContent = 'Enviar';
    };

    img.src = event.target.result;
  };

  reader.onerror = function() {
    btn.disabled = false;
    btn.textContent = 'Enviar';
  };

  reader.readAsDataURL(file);
});
