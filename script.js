// ⚠️ IMPORTANTE: Reemplaza esta URL con la de tu despliegue activo de Google Apps Script.
const URL_GOOGLE_SCRIPT = 'https://script.google.com/macros/s/AKfycbyM8eCuLyO0eDamk58hDXeKzXrNuOZWj8bX8Z0NiyzfhZ5IfHXuiPbuigfBT7BsDwqeMQ/exec';

document.getElementById('formularioCredenciales').addEventListener('submit', function (e) {
  e.preventDefault();

  const btn = document.getElementById('btnEnviar');
  const form = e.target;

  btn.disabled = true;
  btn.textContent = 'Enviando...';

  const fileInput = form.querySelector('input[type="file"]');
  const file = fileInput && fileInput.files ? fileInput.files[0] : null;

  if (!file) {
    alert('Por favor selecciona una imagen de tu firma.');
    btn.disabled = false;
    btn.textContent = 'Enviar';
    return;
  }

  if (file.size > 10 * 1024 * 1024) {
    alert('El archivo supera los 10MB.');
    btn.disabled = false;
    btn.textContent = 'Enviar';
    return;
  }

  const reader = new FileReader();
  reader.onload = function (event) {
    const img = new Image();
    img.onload = function () {
      // Comprimir imagen a máximo 400px para envío rápido y liviano
      const canvas = document.createElement('canvas');
      const MAX_SIZE = 400;
      let width = img.width;
      let height = img.height;

      if (width > height && width > MAX_SIZE) {
        height = Math.round((height * MAX_SIZE) / width);
        width = MAX_SIZE;
      } else if (height > MAX_SIZE) {
        width = Math.round((width * MAX_SIZE) / height);
        height = MAX_SIZE;
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);

      const compressedBase64 = canvas.toDataURL('image/jpeg', 0.6);

      const payload = {
        correo: form.correo.value,
        razon_social: form.razon_social.value,
        tipo_documento: form.tipo_documento.value,
        numero_documento: form.numero_documento.value,
        lugar_expedicion: form.lugar_expedicion.value,
        nombre_completo: form.nombre_completo.value,
        cargo: form.cargo.value,
        firma_base64: compressedBase64,
        firma_nombre: file.name.replace(/\.[^/.]+$/, '') + '.jpg'
      };

      fetch(URL_GOOGLE_SCRIPT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          if (!res.ok) {
            throw new Error('Error de red al comunicarse con el servidor.');
          }
          return res.json();
        })
        .then(function (data) {
          if (data.result === 'success') {
            window.location.href = 'exito.html';
          } else {
            throw new Error(data.error || 'Error del servidor');
          }
        })
        .catch(function (error) {
          alert('❌ Error al enviar: ' + error.message);
          btn.disabled = false;
          btn.textContent = 'Enviar';
        });
    };

    img.onerror = function () {
      alert('❌ No se pudo leer la imagen seleccionada. Intenta con otro archivo JPG o PNG.');
      btn.disabled = false;
      btn.textContent = 'Enviar';
    };

    img.src = event.target.result;
  };

  reader.onerror = function () {
    alert('❌ Error al cargar el archivo.');
    btn.disabled = false;
    btn.textContent = 'Enviar';
  };

  reader.readAsDataURL(file);
});
