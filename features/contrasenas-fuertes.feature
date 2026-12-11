# language: es
Característica: Contraseñas fuertes
  Para evitar hackeos
  Como administrador
  Quiero que la aplicación requiera contraseñas fuertes

  Escenario: Registración falla por contraseña con menos de 8 caracteres
    Cuando quiero registrarme con contraseña "Seg123"
    Entonces obtengo un error

  Escenario: Registración falla por contraseña sin una mayúscula
    Cuando quiero registrarme con contraseña "segura123"
    Entonces obtengo un error

  Escenario: Registración falla por contraseña sin una minúscula
    Cuando quiero registrarme con contraseña "SEGURA123"
    Entonces obtengo un error

  Escenario: Registración falla por contraseña sin un número
    Cuando quiero registrarme con contraseña "SeguraCla"
    Entonces obtengo un error
