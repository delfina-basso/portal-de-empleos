# language: es
Característica: Registro de empleadores
  Para publicar ofertas
  Como empleador
  Quiero registrarme

  Escenario: Registro exitoso
    Cuando se registra con los datos:
      | nombre       | Juana             |
      | apellido     | Lopez             |
      | email        | juana@example.com |
      | contraseña   | Secreta123        |
      | confirmación | Secreta123        |
    Entonces puede publicar ofertas
    Y se le muestra que inició sesión como "Juana (juana@example.com)"
    Y la contraseña de "juana@example.com" no se guarda en texto plano
    Y la suscripción de "juana@example.com" es "GRATUITA"

  Esquema del escenario: Registro con suscripción <suscripción>
    Cuando se registra con los datos:
      | nombre       | Juana             |
      | apellido     | Lopez             |
      | email        | <email>           |
      | contraseña   | Secreta123        |
      | confirmación | Secreta123        |
      | suscripción  | <suscripción>     |
    Entonces la suscripción de "<email>" es "<código>"

    Ejemplos:
      | suscripción | código      | email                  |
      | Gratuita    | GRATUITA    | juana@example.com      |
      | Empresarial | EMPRESARIAL | juana@example.com      |
      | ONG         | ONG         | juana@organizacion.ong |

  Escenario: Se puede elegir la suscripción ONG con un email .ong
    Cuando se registra con los datos:
      | nombre       | Juana                 |
      | apellido     | Lopez                 |
      | email        | test@organizacion.ong |
      | contraseña   | Secreta123            |
      | confirmación | Secreta123            |
      | suscripción  | ONG                   |
    Entonces puede publicar ofertas
    Y la suscripción de "test@organizacion.ong" es "ONG"

  Escenario: Se puede elegir la suscripción ONG con un email .ong.com
    Cuando se registra con los datos:
      | nombre       | Juana                     |
      | apellido     | Lopez                     |
      | email        | test@organizacion.ong.com |
      | contraseña   | Secreta123                |
      | confirmación | Secreta123                |
      | suscripción  | ONG                       |
    Entonces puede publicar ofertas
    Y la suscripción de "test@organizacion.ong.com" es "ONG"

  Escenario: No se puede elegir la suscripción ONG con un email de gmail
    Cuando se registra con los datos:
      | nombre       | Juana          |
      | apellido     | Lopez          |
      | email        | test@gmail.com |
      | contraseña   | Secreta123     |
      | confirmación | Secreta123     |
      | suscripción  | ONG            |
    Entonces ve el mensaje de error "Suscripción inválida para su tipo de mail"
    Y no puede publicar ofertas

  Escenario: No se puede elegir la suscripción ONG con .ong antes del arroba
    Cuando se registra con los datos:
      | nombre       | Juana              |
      | apellido     | Lopez              |
      | email        | test.ong@gmail.com |
      | contraseña   | Secreta123         |
      | confirmación | Secreta123         |
      | suscripción  | ONG                |
    Entonces ve el mensaje de error "Suscripción inválida para su tipo de mail"
    Y no puede publicar ofertas

  Escenario: No se puede elegir la suscripción ONG si el dominio no tiene el segmento .ong completo
    Cuando se registra con los datos:
      | nombre       | Juana                      |
      | apellido     | Lopez                      |
      | email        | test@organizacion.ongs.com |
      | contraseña   | Secreta123                 |
      | confirmación | Secreta123                 |
      | suscripción  | ONG                        |
    Entonces ve el mensaje de error "Suscripción inválida para su tipo de mail"
    Y no puede publicar ofertas

  Escenario: No se puede registrar dos veces el mismo email
    Dado que existe el empleador:
      | nombre     | Marta             |
      | apellido   | Suarez            |
      | email      | marta@example.com |
      | contraseña | Secreta123        |
    Cuando se registra con nombre "Otra", apellido "Persona", email "MARTA@example.com", contraseña "OtraClave123" y confirmación "OtraClave123"
    Entonces ve el mensaje de error "Ya existe un empleador registrado con el email marta@example.com"
    Y no puede publicar ofertas

  Escenario: No se puede registrar un empleador si las contraseñas no coinciden
    Cuando se registra con nombre "Juana", apellido "Lopez", email "juana@example.com", contraseña "Secreta123" y confirmación "distinta123"
    Entonces ve el mensaje de error "Las contraseñas no coinciden"
    Y no puede publicar ofertas

  Escenario: No se puede registrar sin fecha de nacimiento
    Cuando se registra con los datos:
      | nombre              | Juana             |
      | apellido            | Lopez             |
      | email               | juana@example.com |
      | contraseña          | Secreta123        |
      | confirmación        | Secreta123        |
      | fecha de nacimiento |                   |
    Entonces ve el mensaje de error "La fecha de nacimiento es obligatoria"
