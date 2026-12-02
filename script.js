// ⚠️ IMPORTANTE: Reemplaza esta URL con la que te dé Google Apps Script al implementarlo.
const URL_GOOGLE_SCRIPT = 'https://script.google.com/macros/s/AKfycbyM8eCuLyO0eDamk58hDXeKzXrNuOZWj8bX8Z0NiyzfhZ5IfHXuiPbuigfBT7BsDwqeMQ/exec';

document.getElementById('formularioCredenciales').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const btn = document.getElementById('btnEnviar');
    const mensaje = document.getElementById('mensaje');
    const form = e.target;
    
    btn.disabled = true;
    btn.textContent = 'Enviando...';
    mensaje.textContent = '';

    const fileInput = form.querySelector('input[type="file"]');
    const file = fileInput.files[0];

    if (file && file.size > 10 * 1024 * 1024) {
        mensaje.style.color = 'red';
        mensaje.textContent = 'El archivo supera los 10MB.';
        btn.disabled = false;
        btn.textContent = 'Enviar';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(event) {
        const img = new Image();
        img.onload = function() {
            // 🚀 OPTIMIZACIÓN: Comprimir la imagen antes de enviarla
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 600; // Tamaño más que suficiente para una firma
            const MAX_HEIGHT = 600;
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
            } else {
                if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            
            // Convertir a JPEG con 70% de calidad
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.7);
            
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

            enviarDatos(payload, btn, mensaje, form);
        };
        img.src = event.target.result;
    };

    if (file) {
        reader.readAsDataURL(file);
    } else {
        enviarDatos({}, btn, mensaje, form); 
    }
});

function enviarDatos(payload, btn, mensaje, form) {
    fetch(URL_GOOGLE_SCRIPT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload) 
    })
    .then(res => {
        if (!res.ok) throw new Error("Error en el servidor");
        return res.json();
    })
    .then(data => {
        if (data.result === 'success') {
            window.location.href = 'exito.html';
        } else {
            throw new Error(data.error || 'Error desconocido');
        }
    })
    .catch(error => {
        mensaje.style.color = 'red';
        mensaje.textContent = '❌ Error al enviar: ' + error.message;
        btn.disabled = false;
        btn.textContent = 'Enviar';
    });
}
