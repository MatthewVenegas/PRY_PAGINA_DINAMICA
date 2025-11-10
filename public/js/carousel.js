(function(){
  const carouselEl = document.getElementById('albumCarousel');
  if(!carouselEl) return;

  const audios = carouselEl.querySelectorAll('.album-audio');
  const vinylVideos = carouselEl.querySelectorAll('.vinyl-video');

  function pauseAllAudios(){
    audios.forEach(a => {
      try { a.pause(); a.currentTime = 0; } catch(e){}
    });
  }

  function pauseAllVinylVideos(){
    vinylVideos.forEach(v => {
      try { 
        // Si quieres que solo uno reproduzca, pausamos todos
        v.pause();
        v.currentTime = 0;
        v.classList.remove('rotating');
      } catch(e){}
    });
  }

  // Antes de deslizar: pausamos todo
  carouselEl.addEventListener('slide.bs.carousel', ()=> {
    pauseAllAudios();
    pauseAllVinylVideos();
  });

  // Al terminar de deslizar: reproducimos el video del slide activo (intentamos play)
  carouselEl.addEventListener('slid.bs.carousel', ()=> {
    pauseAllAudios();
    pauseAllVinylVideos();

    const active = carouselEl.querySelector('.carousel-item.active');
    if(!active) return;

    // Reproducir video del vinilo (muted para evitar bloqueo)
    const video = active.querySelector('.vinyl-video');
    if(video){
      video.muted = true;
      const p = video.play();
      if(p !== undefined){
        p.catch(()=> {
          // autoplay bloqueado, el usuario deberá dar play manual
        });
      }
      // if you want the CSS spin instead of video built-in rotation:
      // video.classList.add('rotating');
    }
  });

  // Si el usuario da play a un audio: pausamos otros audios y pausamos vinilos
  audios.forEach(a=>{
    a.addEventListener('play', ()=> {
      audios.forEach(other => { if(other !== a){ try{ other.pause(); other.currentTime = 0; }catch(e){} }});
      // parar videos de vinilo (para que no compitan con el audio)
      pauseAllVinylVideos();
    });

    a.addEventListener('pause', ()=> {
      // nada especial
    });

    a.addEventListener('ended', ()=> {
      // nada especial
    });
  });

  // Sincronizar rotación CSS si el video se reproduce/pausa manualmente
  vinylVideos.forEach(v=>{
    v.addEventListener('play', ()=> v.classList.add('rotating'));
    v.addEventListener('pause', ()=> v.classList.remove('rotating'));
    v.addEventListener('ended', ()=> v.classList.remove('rotating'));
  });

  // Estado inicial
  pauseAllAudios();
  pauseAllVinylVideos();

  // fanform.js — pegar en tu archivo .js (sin <script>)
(function () {
  'use strict';

  const form = document.getElementById('fanForm');
  const successAlert = document.getElementById('fanSuccess');
  const STORAGE_KEY = 'fans_local_submissions_v1';

  if (!form) {
    console.warn('fanForm no encontrado en el DOM. Asegúrate que el id="fanForm" exista.');
    return;
  }

  // Guarda objeto en localStorage (array)
  function saveLocally(payload) {
    try {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      stored.push(payload);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch (e) {
      console.error('Error guardando en localStorage:', e);
    }
  }

  // Mostrar mensaje de éxito usando Bootstrap Alert si existe, si no fallback
  function showSuccessMessage(text) {
    if (successAlert) {
      // dejar el texto (si el elemento tiene un botón close, no lo rompemos)
      successAlert.style.display = 'block';
      successAlert.classList.add('show');
      // Si el elemento tiene children (botón close), ponemos el texto en un nodo separado
      successAlert.querySelector && (function () {
        // intenta poner el texto antes del botón-close si existe
        const closeBtn = successAlert.querySelector('.btn-close');
        if (closeBtn) {
          // inserta el texto antes del close button
          const txtNode = document.createTextNode(text + ' ');
          successAlert.insertBefore(txtNode, closeBtn);
        } else {
          successAlert.textContent = text;
        }
      })();

      // auto cerrar en 4.5s
      setTimeout(() => {
        try {
          // usa la API bootstrap si está disponible
          if (window.bootstrap && bootstrap.Alert) {
            const inst = bootstrap.Alert.getOrCreateInstance(successAlert);
            inst.close();
          } else {
            successAlert.classList.remove('show');
            successAlert.style.display = 'none';
          }
        } catch (e) {
          successAlert.style.display = 'none';
        }
      }, 4500);
    } else {
      // fallback
      alert(text);
    }
  }

  // Al enviar el formulario
  form.addEventListener('submit', function (evt) {
    evt.preventDefault();
    form.classList.add('was-validated');

    // Chequeo HTML5
    if (!form.checkValidity()) {
      // enfocar primer campo inválido
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    // Construir payload desde los campos del form (ajusta nombres si los cambias)
    const payload = {
      fanName: form.elements['fanName'] ? form.elements['fanName'].value.trim() : '',
      fanEmail: form.elements['fanEmail'] ? form.elements['fanEmail'].value.trim() : '',
      // NO guardamos contraseñas en claro en producción; aquí es demo
      fanAge: form.elements['fanAge'] ? form.elements['fanAge'].value : '',
      fanCountry: form.elements['fanCountry'] ? form.elements['fanCountry'].value : '',
      fanFavAlbum: form.elements['fanFavAlbum'] ? form.elements['fanFavAlbum'].value : '',
      fanMessage: form.elements['fanMessage'] ? form.elements['fanMessage'].value.trim() : '',
      createdAt: new Date().toISOString()
    };

    // Guardar localmente (offline / sin servidor)
    saveLocally(payload);

    // Mostrar mensaje y resetear
    showSuccessMessage('¡Gracias! Tu inscripción de fan fue registrada localmente.');
    form.reset();
    form.classList.remove('was-validated');

    // opcional: consola para depuración
    console.log('Fan guardado localmente:', payload);
  });

  // Función utilitaria para ver las subs guardadas desde consola (dev)
  window._getSavedFans = function () {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      console.error('Error leyendo storage:', e);
      return [];
    }
  };

  // (Opcional) Si quieres vaciar la lista desde consola: window._clearSavedFans()
  window._clearSavedFans = function () {
    localStorage.removeItem(STORAGE_KEY);
    console.info('Storage de fans borrado.');
  };

})();


  // opcional: iniciar reproducción del primer vinilo (si quieres)
  // const firstVideo = carouselEl.querySelector('.carousel-item.active .vinyl-video');
  // if (firstVideo) { firstVideo.muted = true; firstVideo.play().catch(()=>{}); }
})();
