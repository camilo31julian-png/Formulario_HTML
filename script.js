// ⚠️ IMPORTANTE: Reemplaza esta URL con la que te dé Google Apps Script.
const URL_GOOGLE_SCRIPT = 'https://script.google.com/macros/s/AKfycbyM8eCuLyO0eDamk58hDXeKzXrNuOZWj8bX8Z0NiyzfhZ5IfHXuiPbuigfBT7BsDwqeMQ/exec';

document.getElementById('formularioCredenciales').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const btn = document.getElementById('btnEnviar');
    const form = e.target;
    
    btn.disabled = true;
    btn.textContent = 'Enviando...';

    const fileInput = form.querySelector('input[type="file"]');
    const file = fileInput.files[0];

    if (file && file.size > 10 * 1024 * 1024) {
        alert('El archivo supera los 10MB.');
        btn.disabled = false;
        btn.textContent = 'Enviar';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            // Comprimir imagen a 400px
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
                firma_nombre: file.name.replace(/\.[^/.]+$/, "") + ".jpg"
            };

            // 🚀 AQUÍ ESTÁ EL TRUCO: keepalive evita que se cancele el envío
            fetch(URL_GOOGLE_SCRIPT, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify(payload),
                keepalive: true 
            })
            .then(res => res.json())
            .then(data => {
                if (data.result === 'success') {
                    window.location.href = 'exito.html';
                } else {
                    throw new Error("Error del servidor");
                }
            })
            .catch(error => {
                alert('Error al enviar. Revisa tu conexión.');
                btn.disabled = false;
                btn.textContent = 'Enviar';
            });
        };
        img.src = event.target.result;
    };

    if (file) {
        reader.readAsDataURL(file);
    }
});
