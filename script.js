// Funciones  comunes
// Mostrar mensajes tipo toast  
function showToast(type, message, ms = 2600) {
  const t = document.createElement('div');
  t.className = `toast toast--${type}`;
  t.textContent = message;
  document.body.appendChild(t);

  // auto ocultar y remover
  setTimeout(() => {
    t.style.transition = 'opacity 200ms ease-out, transform 200ms ease-out';
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(-6px)';
    setTimeout(() => t.remove(), 220);
  }, ms);
}

// Local Storage - Gestión de Usuarios

// Guardar usuarios en localStorage
function saveUser(user) {
  try {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    users.push(user);
    localStorage.setItem("users", JSON.stringify(users));
    console.log("Usuario guardado:", user);
    console.log("Usuarios totales:", users.length);
    console.log("localStorage actualizado:", localStorage.getItem("users"));
  } catch (error) {
    console.error("Error al guardar usuario:", error);
  }
}

// Buscar usuario por correo
function findUser(email) {
  try {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    console.log("Buscando usuario con email:", email);
    console.log("Usuarios disponibles:", users);
    return users.find(u => u.email === email);
  } catch (error) {
    console.error("Error al buscar usuario:", error);
    return null;
  }
}

// Verificar si un correo ya está registrado
function isEmailRegistered(email) {
  return findUser(email) !== undefined;
}

// Función para debug - mostrar todos los usuarios
function mostrarUsuarios() {
  const users = JSON.parse(localStorage.getItem("users")) || [];
  console.log("=== USUARIOS REGISTRADOS ===");
  console.log("Total de usuarios:", users.length);
  users.forEach((user, index) => {
    console.log(`Usuario ${index + 1}:`, {
      nombre: user.nombre,
      email: user.email,
      generos: user.generos,
      telefono: user.telefono
    });
  });
}

// Debug inicial - mostrar estado del localStorage al cargar la página
document.addEventListener('DOMContentLoaded', function() {
  console.log("=== ESTADO INICIAL DEL LOCALSTORAGE ===");
  console.log("localStorage completo:", localStorage);
  console.log("Clave 'users':", localStorage.getItem("users"));
  mostrarUsuarios();
});

// Validaciones de Registro
const registroForm = document.getElementById('registroForm');
if (registroForm) {
  registroForm.addEventListener('submit', function (e) {
    e.preventDefault();
    console.log("=== INICIANDO PROCESO DE REGISTRO ===");

    const nombre = document.getElementById('nombre').value.trim();
    const correo = document.getElementById('correo').value.trim();
    const pass = document.getElementById('password').value;
    const confirmPass = document.getElementById('confirmPassword').value;
    const generos = Array.from(document.querySelectorAll('input[name="genero"]:checked'));
    const tel = (document.getElementById('telefono').value || '').trim();

    console.log("Datos del formulario:", { nombre, correo, generos: generos.length, telefono: tel });

    // Nombre: solo letras y espacios, máx 100
    if (!/^[a-zA-ZÁÉÍÓÚáéíóúÑñ\s]{1,100}$/.test(nombre)) {
      showToast('error', 'Error (Registro): el nombre solo debe contener letras y espacios (máx. 100).');
      return;
    }

    // Correo @duoc.cl y máx 60
    if (!/^[a-zA-Z0-9._%+-]+@duoc\.cl$/.test(correo) || correo.length > 60) {
      showToast('error', 'Error (Registro): usa tu correo institucional @duoc.cl (máx. 60 caracteres).');
      return;
    }

    // Password: 10+ carac, 1 mayús, 1 minús, 1 número, 1 símbolo
    const regexPass = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%!]).{10,}$/;
    if (!regexPass.test(pass)) {
      showToast('error', 'Error (Registro): la contraseña debe tener 10+ carac., 1 mayúscula, 1 minúscula, 1 número y 1 símbolo.');
      return;
    }

    if (pass !== confirmPass) {
      showToast('error', 'Error (Registro): las contraseñas no coinciden.');
      return;
    }

    // Al menos un género seleccionado
    if (generos.length < 1) {
      showToast('error', 'Error (Registro): selecciona al menos un género favorito.');
      return;
    }

    // Teléfono (opcional) formato básico
    if (tel && !/^\+?\d{7,15}$/.test(tel)) {
      showToast('error', 'Error (Registro): ingresa un teléfono válido (opcional).');
      return;
    }

    // Validar que el correo no esté registrado previamente
    const usuarioExistente = findUser(correo);
    if (usuarioExistente) {
      showToast('error', 'Error (Registro): este correo ya está registrado.');
      return;
    }

    // Crear objeto usuario con todos los datos
    const nuevoUsuario = {
      nombre: nombre,
      email: correo,
      password: pass,
      generos: generos.map(g => g.value),
      telefono: tel,
      fechaRegistro: new Date().toISOString()
    };

    console.log("Nuevo usuario a guardar:", nuevoUsuario);

    // Guardar usuario en localStorage
    saveUser(nuevoUsuario);

    showToast('success', '¡Registro completado correctamente!');

    // Limpiar formulario después del registro exitoso
    registroForm.reset();

    // Redirigir a index.html después de un breve delay para que se vea el mensaje de éxito
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1500);
  });
}

// Validaciones de Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  loginForm.addEventListener('submit', function (e) {
    e.preventDefault();
    console.log("=== INICIANDO PROCESO DE LOGIN ===");

    const correo = document.getElementById('loginCorreo').value.trim();
    const pass = document.getElementById('loginPassword').value;

    console.log("Intentando login con:", correo);

    if (correo === '' || pass === '') {
      showToast('error', 'Error (Login): completa todos los campos.');
      return;
    }

    // Buscar usuario en localStorage
    const usuario = findUser(correo);
    console.log("Usuario encontrado:", usuario);
    
    if (!usuario) {
      showToast('error', 'Error (Login): correo no registrado.');
      return;
    }

    if (usuario.password !== pass) {
      showToast('error', 'Error (Login): contraseña incorrecta.');
      return;
    }

    // Login exitoso
    showToast('success', `¡Bienvenido/a ${usuario.nombre} a GameZone!`);
    
    // Guardar sesión activa
    localStorage.setItem('currentUser', JSON.stringify(usuario));
    console.log("Sesión iniciada para:", usuario.nombre);
    
    // Redirigir a la página principal después de un breve delay
    setTimeout(() => {
      window.location.href = 'principal.html';
    }, 1500);
  });
}