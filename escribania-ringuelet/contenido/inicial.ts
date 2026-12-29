import type { Contenido } from './esquema'

/**
 * Contenido de arranque. Se usa mientras nadie haya guardado cambios desde el
 * panel o desde Claude; después manda la última versión de la base.
 */
export const inicial: Contenido = {
  datos: {
    nombre: 'Escribanía Ringuelet Scatolini',
    descripcion:
      'Escribanía en Canning, partido de Ezeiza, titular del Registro Notarial N.º 1 de Ezeiza y en actividad desde 1975. Escrituras de inmuebles, sucesiones, sociedades, poderes, certificaciones y actas.',
    registro: 'Registro N.º 1 del Distrito Notarial Ezeiza',
    fundada: '1975',
    direccion: 'Avenida Mariano Castex 3489, Oficina 6',
    localidad: 'Canning',
    partido: 'Ezeiza',
    provincia: 'Buenos Aires',
    codigoPostal: '',
    latitud: -34.864839,
    longitud: -58.503525,
    mapa: 'https://www.google.com/maps/search/?api=1&query=Escribania+Ringuelet+Scatolini+Mariano+Castex+3489+Canning',
    telefonos: ['011 4295 8794', '011 4295 8345'],
    whatsapp: '5492214597704',
    email: 'escribaniaringueletscatolini@gmail.com',
    instagram: 'https://www.instagram.com/escribania_ringueletscatolini/',
    perfiles: [],
    diasAtencion: 'Lunes a viernes',
    horaAbre: '10:00',
    horaCierra: '16:00',
    zonas: ['Canning', 'Ezeiza', 'Tristán Suárez', 'Carlos Spegazzini', 'La Unión', 'Esteban Echeverría'],
  },

  inicio: {
    titulo: 'Escribanía en',
    tituloDestacado: 'Canning y Ezeiza',
    bajada:
      'Registro Notarial N.º 1 de Ezeiza. Desde 1975 acompañamos escrituras, sucesiones, sociedades y trámites notariales en la zona.',
    imagen: '/placeholder2.webp',
    destacados: [
      { icono: 'tilde', titulo: 'En actividad desde 1975', descripcion: 'Tres escribanos y más de 50 años de trabajo notarial en Ezeiza' },
      { icono: 'personas', titulo: 'Confianza', descripcion: 'Más de 80.000 clientes en nuestra trayectoria' },
      { icono: 'reloj', titulo: 'Atención personalizada', descripcion: 'Asesoramiento profesional y seguimiento de cada caso' },
      { icono: 'mapa', titulo: 'En Canning', descripcion: 'Avenida Mariano Castex 3489, Oficina 6, con fácil acceso desde la zona' },
    ],
    tituloSeo: 'Escribanía en Canning y Ezeiza | Ringuelet Scatolini',
    descripcionSeo:
      'Escribanía en Canning, Registro Notarial N.º 1 de Ezeiza, en actividad desde 1975. Escrituras, sucesiones, poderes, sociedades y certificaciones.',
  },

  servicios: [
    {
      slug: 'fideicomisos',
      titulo: 'Fideicomisos',
      icono: 'documento',
      resumen: 'Elaboración y asesoramiento de contratos de fideicomisos, incluyendo fideicomisos inmobiliarios y de administración.',
      texto: `En un fideicomiso, una persona transmite bienes a un administrador, llamado fiduciario, que los maneja con un fin determinado y a favor de los beneficiarios. Los bienes quedan separados del patrimonio personal de quienes participan.

## Para qué se usa
- Desarrollos y emprendimientos inmobiliarios.
- Administración de bienes familiares.
- Garantía de una deuda.
- Planificación sucesoria.

## Qué definimos con vos
Quién administra, qué puede y qué no puede hacer, cuánto dura, quiénes son los beneficiarios y qué pasa con los bienes al terminar. La ley fija un plazo máximo de 30 años, con excepciones para beneficiarios incapaces o con capacidad restringida.`,
      documentos: ['DNI y constancia de CUIT o CUIL de las partes', 'Título de los inmuebles que se van a aportar', 'Si participa una sociedad: estatuto y actas de designación'],
      preguntas: [
        { pregunta: '¿El contrato de fideicomiso se inscribe?', respuesta: 'Sí, el contrato debe inscribirse en el registro público que corresponda. Si incluye inmuebles, además se hace la escritura de transmisión y se inscribe en el Registro de la Propiedad.' },
      ],
      tituloSeo: 'Fideicomisos inmobiliarios y familiares en Canning',
      descripcionSeo: 'Contratos de fideicomiso inmobiliario, de administración y en garantía. Escribanía en Canning, Registro Notarial N.º 1 de Ezeiza.',
    },
    {
      slug: 'planificacion-sucesoria',
      titulo: 'Planificación Sucesoria',
      icono: 'personas',
      resumen: 'Asesoramiento integral para organizar la transmisión de bienes y evitar conflictos futuros.',
      texto: `Planificar la sucesión es decidir en vida cómo se van a transmitir tus bienes, dentro de los límites que fija la ley. Sirve para ordenar el patrimonio, proteger a quien lo necesita y evitar conflictos entre herederos.

## Qué herramientas existen
- Testamento por escritura pública.
- Donación de inmuebles, con o sin reserva de usufructo.
- Fideicomiso.
- Partición de los bienes por donación.

## Qué límite pone la ley
El Código Civil y Comercial protege la porción de los herederos forzosos, que son los descendientes, los ascendientes y el cónyuge. En la primera consulta vemos cómo está compuesta la familia, qué bienes hay y qué alternativa se ajusta a tu caso.`,
      documentos: [
        'DNI y datos de estado civil',
        'Partidas o libreta que acrediten los vínculos familiares',
        'Títulos de los inmuebles y detalle de los demás bienes',
      ],
      preguntas: [
        { pregunta: '¿Puedo dejarle todo a una sola persona?', respuesta: 'Si tenés herederos forzosos (hijos, padres o cónyuge), la ley les reserva una parte. Podés disponer libremente del resto. Si no los tenés, podés disponer de todos tus bienes por testamento.' },
        { pregunta: '¿Un testamento se puede cambiar?', respuesta: 'Sí. El testamento se puede modificar o revocar en cualquier momento mientras la persona viva y conserve su capacidad.' },
      ],
      tituloSeo: 'Planificación sucesoria y testamentos en Canning',
      descripcionSeo: 'Testamento, donación o fideicomiso: opciones para organizar la transmisión de tus bienes. Escribanía en Canning, Registro N.º 1 de Ezeiza.',
    },
    {
      slug: 'compraventa-de-inmuebles',
      titulo: 'Compraventa de Inmuebles',
      icono: 'casa',
      resumen: 'Gestión completa de operaciones inmobiliarias, desde la reserva hasta la escritura pública.',
      texto: `La compraventa de un inmueble se formaliza por escritura pública. El escribano estudia el título, pide los certificados, calcula y retiene los impuestos que correspondan, autoriza la escritura y la inscribe en el Registro de la Propiedad.

Trabajamos con casas, departamentos, lotes y propiedades en barrios cerrados de Canning, Ezeiza y alrededores.

## Cómo es el proceso
- Revisamos el título y la situación del inmueble antes de que firmes o entregues dinero.
- Pedimos los certificados de dominio e inhibiciones, el catastral y los de deuda.
- Te pasamos el detalle de gastos, impuestos y honorarios antes de la firma.
- Firmamos la escritura en la escribanía y la inscribimos en el Registro.
- Te avisamos cuando la escritura inscripta está lista para retirar.

## Compra con crédito hipotecario
Cuando la compra se hace con un crédito, la hipoteca se firma junto con la escritura e interviene un escribano de la nómina del banco. Integramos las nóminas de Banco Nación, Banco Provincia y Banco Hipotecario.`,
      documentos: [
        'DNI de todas las partes y constancia de CUIT o CUIL',
        'Título de propiedad (escritura anterior)',
        'Boleto de compraventa o reserva, si ya firmaste',
        'Últimas boletas de ARBA, municipal y servicios',
        'Reglamento de copropiedad o del barrio y libre deuda de expensas, si corresponde',
        'Datos del estado civil y del cónyuge de cada parte',
      ],
      preguntas: [
        { pregunta: '¿Quién elige al escribano en una compraventa?', respuesta: 'Lo habitual es que lo elija la parte compradora, salvo que acuerden otra cosa. Si la compra se hace con crédito hipotecario, interviene un escribano de la nómina del banco.' },
        { pregunta: '¿Conviene consultar antes de firmar el boleto?', respuesta: 'Sí. Antes de firmar un boleto o entregar una seña conviene revisar el título, si el inmueble tiene deudas o embargos y las condiciones de la operación. Es más simple corregir algo en ese momento que después.' },
        { pregunta: '¿Cuánto cuesta escriturar?', respuesta: 'Depende del valor de la operación, la valuación fiscal, los impuestos que correspondan y los certificados necesarios. Con los datos del inmueble te preparamos un detalle de gastos por escrito.' },
      ],
      tituloSeo: 'Escritura de compraventa en Canning y Ezeiza',
      descripcionSeo: 'Escrituras de casas, lotes y barrios cerrados en Canning y Ezeiza: pasos, documentos y gastos. Escribanos de la nómina de Banco Nación y Provincia.',
    },
    {
      slug: 'constitucion-de-sociedades',
      titulo: 'Constitución de Sociedades',
      icono: 'maletin',
      resumen: 'Asesoramiento para elegir el tipo de sociedad adecuado y redacción de estatutos legales.',
      texto: `Te ayudamos a elegir el tipo de sociedad según quiénes participan, el capital y la actividad, y nos ocupamos del estatuto y de la inscripción.

## Tipos más usados
- SRL: capital dividido en cuotas, frecuente en empresas familiares y pymes.
- SA: capital dividido en acciones.
- SAS: puede tener un solo socio.

También trabajamos con reformas de estatuto, cambios de autoridades, cesión de cuotas y aportes de inmuebles.`,
      documentos: ['DNI, CUIT o CUIL y estado civil de cada socio', 'Nombre propuesto para la sociedad, con alternativas', 'Actividad, domicilio y capital inicial', 'Quiénes van a administrarla'],
      preguntas: [
        { pregunta: '¿Cuánto tarda la inscripción?', respuesta: 'Depende del tipo de sociedad y del organismo que la inscribe. En la consulta te damos una estimación para tu caso.' },
      ],
      tituloSeo: 'Constitución de sociedades SRL, SA y SAS en Canning',
      descripcionSeo: 'Constitución de SRL, SA y SAS, estatutos, reformas y cesión de cuotas. Escribanía en Canning, partido de Ezeiza.',
    },
    {
      slug: 'autorizaciones-y-poderes',
      titulo: 'Autorizaciones y Poderes',
      icono: 'llave',
      resumen: 'Tramitación de autorizaciones de viaje para menores y poderes generales o específicos.',
      texto: `Un poder permite que otra persona firme o haga trámites en tu nombre. Puede ser general, para administrar tus asuntos, o especial, para un acto determinado, como vender un inmueble concreto.

## Autorización de viaje para menores
Para salir del país, los menores de 18 años que no viajan con ambos padres necesitan la autorización de quien no viaja. Se firma ante escribano y conviene hacerla con anticipación.

## Poder para vender o comprar un inmueble
Tiene que hacerse por escritura pública e identificar con claridad qué se autoriza. Si se va a usar en otra provincia o en el exterior, puede necesitar legalización o apostilla.`,
      documentos: ['DNI de quien firma', 'Datos completos y DNI de la persona autorizada', 'Para viajes de menores: DNI del menor y partida de nacimiento o libreta que acredite el vínculo', 'Para poderes sobre inmuebles: título de propiedad'],
      preguntas: [
        { pregunta: '¿La persona autorizada tiene que venir a firmar?', respuesta: 'En general no: el poder lo firma quien lo otorga. Sí necesitamos los datos completos de la persona autorizada.' },
        { pregunta: '¿Un poder se puede dejar sin efecto?', respuesta: 'Sí, en general se puede revocar por escritura pública. Es importante notificar a la persona autorizada y a quienes lo estaban usando.' },
      ],
      tituloSeo: 'Poderes y autorización de viaje de menores | Canning',
      descripcionSeo: 'Poderes generales y especiales, y autorizaciones de viaje para menores en Canning, Ezeiza. Qué documentos traer y cómo pedir turno.',
    },
    {
      slug: 'certificaciones',
      titulo: 'Certificaciones',
      icono: 'firma',
      resumen: 'Certificación de firmas, copias, domicilios y documentos notariales en formato físico o digital.',
      texto: `En la certificación de firma, el escribano verifica la identidad de quien firma y deja constancia de que firmó en su presencia. En la certificación de copia, confirma que la copia coincide con el original que tiene a la vista.

## Para qué se usan
- Contratos de alquiler y boletos de compraventa.
- Formularios y declaraciones ante organismos y empresas.
- Copias de títulos, estatutos y documentos personales.

También hacemos certificaciones en formato digital. Consultanos si el organismo que recibe el documento las acepta.`,
      documentos: ['DNI original y vigente', 'El documento a firmar, sin firmar', 'Para copias: el original y la copia', 'Si firmás por una sociedad: estatuto, acta de designación y constancia de CUIT'],
      preguntas: [
        { pregunta: '¿Puedo traer el documento ya firmado?', respuesta: 'No conviene: la firma tiene que hacerse delante del escribano. Traé el documento sin firmar.' },
        { pregunta: '¿Tienen que venir todos los firmantes juntos?', respuesta: 'No necesariamente. Cada firma se puede certificar por separado, siempre que la persona se presente con su DNI.' },
      ],
      tituloSeo: 'Certificación de firmas y copias en Canning, Ezeiza',
      descripcionSeo: 'Certificación de firmas, copias y documentos en Canning, en papel o digital. Qué traer y horarios de atención de la escribanía.',
    },
    {
      slug: 'proteccion-de-vivienda',
      titulo: 'Protección de Vivienda',
      icono: 'escudo',
      resumen: 'Asesoramiento para inscribir tu vivienda en el Régimen de Protección de la Vivienda, resguardándola de embargos.',
      texto: `El régimen de protección de la vivienda, antes conocido como bien de familia, evita que tu casa sea ejecutada por deudas posteriores a la inscripción, con las excepciones que marca la ley.

## Qué deudas quedan afuera
La protección no alcanza a las expensas, los impuestos y tasas del propio inmueble, las garantías reales como la hipoteca, las deudas por construcción o mejoras de la vivienda ni las cuotas alimentarias a favor de hijos.

## Quién la puede pedir
El titular del inmueble; si son varios, todos juntos. Se puede proteger un solo inmueble. También se puede dejar pedida en la misma escritura de compra.`,
      documentos: ['DNI de los titulares', 'Título de propiedad', 'Partidas o libreta que acrediten el vínculo con los beneficiarios'],
      preguntas: [
        { pregunta: '¿Protege de deudas anteriores?', respuesta: 'No. En general protege frente a deudas nacidas después de la inscripción, por eso conviene hacerla cuanto antes.' },
        { pregunta: '¿Puedo vender una casa protegida?', respuesta: 'Sí. Si estás casado o en unión convivencial inscripta, hace falta la conformidad de tu pareja.' },
      ],
      tituloSeo: 'Protección de la vivienda (bien de familia) | Canning',
      descripcionSeo: 'Cómo proteger tu casa de embargos con el régimen de vivienda, ex bien de familia: requisitos, documentos y excepciones. Escribanía en Canning.',
    },
    {
      slug: 'actas-notariales',
      titulo: 'Actas Notariales',
      icono: 'lapiz',
      resumen: 'Documentación de hechos o situaciones específicas con valor probatorio mediante actas notariales.',
      texto: `En un acta, el escribano deja constancia de lo que ve y comprueba en un momento determinado. Sirve como prueba si después hay un reclamo o un juicio.

## Casos frecuentes
- Estado de un inmueble al entregarlo o recibirlo.
- Daños, filtraciones o avance de una obra.
- Contenido de páginas web, correos o mensajes.
- Notificaciones, intimaciones y entrega de documentación.
- Asambleas y sorteos.`,
      documentos: ['DNI de quien pide el acta', 'Documentación relacionada con el hecho', 'Domicilio y horario si hay que trasladarse'],
      preguntas: [
        { pregunta: '¿El escribano puede ir al lugar?', respuesta: 'Sí, coordinando día y hora. Si el hecho puede cambiar pronto, avisanos al pedir el turno.' },
      ],
      tituloSeo: 'Actas notariales de constatación en Canning y Ezeiza',
      descripcionSeo: 'Actas de constatación, notificaciones, estado de inmuebles y contenido digital en Canning y Ezeiza. Qué documentos hacen falta.',
    },
    {
      slug: 'donaciones',
      titulo: 'Donaciones',
      icono: 'regalo',
      resumen: 'Gestión legal de donaciones de inmuebles para planificar tu patrimonio en vida.',
      texto: `La donación de un inmueble se hace por escritura pública y necesita que la otra parte la acepte. Es frecuente entre padres e hijos.

## Donar y seguir viviendo en la casa
Quien dona puede reservarse el usufructo: transmite la propiedad, pero conserva el derecho de usar el inmueble o alquilarlo mientras viva.

## Antes de donar
Conviene revisar cómo queda la situación frente a los demás herederos, qué impuestos corresponden y qué efecto puede tener la donación si después se quiere vender el inmueble. Lo vemos en la consulta, antes de preparar la escritura.`,
      documentos: ['DNI y constancia de CUIT o CUIL de quien dona y de quien recibe', 'Título de propiedad', 'Datos del estado civil y del cónyuge', 'Últimas boletas de ARBA y municipal'],
      preguntas: [
        { pregunta: '¿Puedo donar mi casa y seguir viviendo ahí?', respuesta: 'Sí, reservándote el usufructo en la misma escritura de donación. Así conservás el uso del inmueble mientras vivas.' },
        { pregunta: '¿Hace falta que firme mi cónyuge?', respuesta: 'Muchas veces sí: depende de si el bien es ganancial y de si es la vivienda familiar. Lo definimos con el título y los datos de estado civil.' },
      ],
      tituloSeo: 'Donación de inmuebles y usufructo en Canning',
      descripcionSeo: 'Cómo donar un inmueble a tus hijos y conservar el usufructo: pasos y documentos. Escribanía en Canning, Registro Notarial N.º 1 de Ezeiza.',
    },
    {
      slug: 'autoproteccion',
      titulo: 'Autoprotección',
      icono: 'escudo-tilde',
      resumen: 'Asesoramiento para decidir el manejo de tus bienes y derechos si no podés hacerlo por vos mismo.',
      texto: `Con un acto de autoprotección dejás por escrito qué querés que se haga con tu salud, tus bienes y tu vida cotidiana si en el futuro no podés decidirlo por tu cuenta.

## Qué podés prever
- Quién querés que te asista o te represente.
- Qué tratamientos médicos aceptás o rechazás.
- Cómo se administran tus bienes.
- Dónde y con quién querés vivir.

Se hace por escritura pública y se puede cambiar mientras conserves tu capacidad.`,
      documentos: ['DNI', 'Datos completos de las personas que querés designar'],
      preguntas: [
        { pregunta: '¿Es solo para personas mayores?', respuesta: 'No. Puede hacerlo cualquier persona mayor de edad y capaz que quiera dejar previstas estas decisiones.' },
      ],
      tituloSeo: 'Actos de autoprotección y directivas médicas | Canning',
      descripcionSeo: 'Dejá por escrito quién decide y cómo se cuidan tu salud y tus bienes. Actos de autoprotección en la escribanía de Canning, Ezeiza.',
    },
    {
      slug: 'regimen-patrimonial-del-matrimonio',
      titulo: 'Régimen Patrimonial del Matrimonio',
      icono: 'corazon',
      resumen: 'Asesoramiento en regímenes de comunidad o separación de bienes y en convenciones matrimoniales.',
      texto: `En Argentina, los cónyuges pueden elegir entre el régimen de comunidad y el de separación de bienes. Si no eligen, se aplica el de comunidad.

## Antes de casarse
La elección se hace en una convención matrimonial por escritura pública, donde también se pueden detallar los bienes que cada uno aporta.

## Después de casarse
El régimen se puede cambiar de común acuerdo, por escritura pública, después de un año de aplicado el anterior. El cambio se anota en el acta de matrimonio para que tenga efecto frente a terceros.`,
      documentos: ['DNI de ambos', 'Acta de matrimonio, si ya están casados', 'Detalle de los bienes y sus títulos, si se van a incluir'],
      preguntas: [
        { pregunta: '¿Qué cambia con la separación de bienes?', respuesta: 'Cada cónyuge conserva la administración y disposición de sus bienes. Para la vivienda familiar sigue haciendo falta el acuerdo de ambos.' },
      ],
      tituloSeo: 'Separación de bienes y convención matrimonial | Canning',
      descripcionSeo: 'Convenciones matrimoniales y cambio de régimen a separación de bienes por escritura pública. Escribanía en Canning, Ezeiza.',
    },
    {
      slug: 'cesion-de-derechos',
      titulo: 'Cesión de Derechos',
      icono: 'compartir',
      resumen: 'Tramitación de cesión de derechos posesorios y hereditarios de manera legal y transparente.',
      texto: `La cesión permite transferir a otra persona un derecho que tenés, aunque todavía no haya una escritura de propiedad a tu nombre.

## Cesión de derechos hereditarios
Un heredero puede ceder su parte en una herencia. Se hace por escritura pública y conviene presentarla en el expediente de la sucesión.

## Cesión de derechos posesorios
Quien posee un inmueble puede ceder esa posesión. No equivale a transmitir la propiedad: antes de firmar conviene revisar la documentación y la situación real del inmueble.`,
      documentos: ['DNI y constancia de CUIT o CUIL de las partes', 'Datos del expediente sucesorio, si existe', 'Documentación que acredite la posesión: boletos, impuestos, servicios', 'Datos del estado civil y del cónyuge'],
      preguntas: [
        { pregunta: '¿Con una cesión de derechos posesorios soy propietario?', respuesta: 'No. Recibís la posesión y sus antecedentes. Para tener el título de propiedad hace falta otro trámite, que depende de cada caso.' },
      ],
      tituloSeo: 'Cesión de derechos hereditarios y posesorios | Canning',
      descripcionSeo: 'Cesión de derechos hereditarios y posesorios por escritura pública: qué se transmite y qué documentos traer. Escribanía en Canning, Ezeiza.',
    },
  ],

  nosotros: {
    texto: `Somos una escribanía con más de 50 años de trayectoria en la zona sur del Gran Buenos Aires. La fundó en 1975 el escribano Andrés Ringuelet, en la ciudad de Ezeiza, y desde 2015 atendemos en Canning.

Hoy continúan ese trabajo los escribanos Andrés A. Ringuelet y Juan Luciano Scatolini, con experiencia en la actividad pública y privada. Incorporamos herramientas digitales y mantenemos la forma de trabajar de siempre: seguimiento de cada caso y trato directo.

La escribanía es titular del Registro N.º 1 del Distrito Notarial Ezeiza e integra las nóminas de escribanos de Banco Nación, Banco Provincia y Banco Hipotecario.`,
    imagen: '/aboutUs.webp',
    equipo: [
      { nombre: 'Andrés Ringuelet', rol: 'Fundador', foto: '/iaia.jpg', descripcion: 'Escribano. Fundó la escribanía en Ezeiza en 1975.' },
      { nombre: 'Andrés A. Ringuelet', rol: 'Escribano', foto: '/papi.jpg', descripcion: 'Se incorporó en 2005, con experiencia en la actividad pública y privada.' },
      { nombre: 'Juan Luciano Scatolini', rol: 'Escribano', foto: '/luciano.jpg', descripcion: 'Se incorporó en 2011, con experiencia en la actividad pública y privada.' },
    ],
    trayectoria: [
      { anio: '1975', titulo: 'Fundación de la Escribanía', descripcion: 'Don Andrés Ringuelet funda la primera escribanía en la ciudad de Ezeiza.' },
      { anio: '1990', titulo: 'Expansión de Servicios', descripcion: 'La escribanía amplía su gama de servicios para incluir asesoramiento en fideicomisos y contratos societarios.' },
      { anio: '2005', titulo: 'Incorporación de Andrés A. Ringuelet', descripcion: 'Andrés A. Ringuelet se une al equipo, aportando nuevas perspectivas y conocimientos tanto en la actividad pública como privada.' },
      { anio: '2011', titulo: 'Incorporación de Juan Luciano Scatolini', descripcion: 'Juan Luciano Scatolini se une al equipo, aportando perspectivas y conocimientos tanto en la actividad pública como privada.' },
      { anio: '2015', titulo: 'Apertura en Canning', descripcion: 'Se establece la primera escribanía en la localidad de Canning, Ezeiza.' },
      { anio: '2020', titulo: 'Digitalización de Servicios', descripcion: 'Implementación de sistemas digitales para mejorar la eficiencia y accesibilidad de los servicios notariales.' },
    ],
    bancos: [
      { nombre: 'Banco Nación', logo: '/bancoNacion.png' },
      { nombre: 'Banco Provincia', logo: '/bancoProvincia.png' },
      { nombre: 'Banco Hipotecario', logo: '/bancohipotecario.png' },
    ],
  },

  noticias: [
    {
      slug: 'montos-y-alicuotas-actividad-notarial-julio-2024',
      titulo: 'Actualización de montos y alícuotas en la actividad notarial',
      resumen: 'Incluye los valores actualizados para impuestos como Sellos y Transmisión Gratuita de Bienes, además de los parámetros del Código de Oferta de Transferencia de Inmuebles (COTI) y disposiciones sobre prevención de lavado de activos.',
      texto: '', fecha: '2024-07-31', imagen: '/news2.webp', pdf: '/news2.pdf', publicada: true,
    },
    {
      slug: 'encuadre-impositivo-transferencia-de-inmuebles',
      titulo: 'Cuadro sintético sobre encuadre impositivo de la transferencia onerosa de inmuebles',
      resumen: 'Resumen de las implicancias fiscales para la transferencia de inmuebles según las leyes 27.430 y 27.743. Incluye cambios en el impuesto a las ganancias, derogación del impuesto a la transferencia de inmuebles y detalles sobre exenciones para ventas de casa-habitación.',
      texto: '', fecha: '2024-07-08', imagen: '/news4.webp', pdf: '/news4.pdf', publicada: true,
    },
    {
      slug: 'informes-y-registros-uif',
      titulo: 'Cuadro resumen de informes y registros para la Unidad de Información Financiera (UIF)',
      resumen: 'Resumen de las obligaciones de presentación a la UIF, incluyendo informes de autoevaluación de riesgos, reportes de operaciones sospechosas, y reportes sistemáticos mensuales y anuales relacionados con la prevención del lavado de activos y financiación del terrorismo.',
      texto: '', fecha: '2024-03-01', imagen: '/news3.webp', pdf: '/news3.pdf', publicada: true,
    },
    {
      slug: 'ley-impositiva-2024',
      titulo: 'Modificaciones introducidas por la Ley Impositiva 2024',
      resumen: 'Principales cambios en impuestos como Sellos y Transmisión Gratuita de Bienes, incluyendo nuevas alícuotas y exenciones relacionadas con inmuebles y créditos hipotecarios.',
      texto: '', fecha: '2024-01-02', imagen: '/news.webp', pdf: '/news1.pdf', publicada: true,
    },
  ],

  preguntas: [
    { pregunta: '¿Dónde queda la escribanía?', respuesta: 'En Avenida Mariano Castex 3489, Oficina 6, Canning, partido de Ezeiza, provincia de Buenos Aires.' },
    { pregunta: '¿Desde cuándo trabaja en la zona?', respuesta: 'Desde 1975. La fundó el escribano Andrés Ringuelet en la ciudad de Ezeiza, y desde 2015 atiende en Canning.' },
    { pregunta: '¿Qué registro notarial tiene?', respuesta: 'Es titular del Registro N.º 1 del Distrito Notarial Ezeiza.' },
    { pregunta: '¿Cómo pido una consulta?', respuesta: 'Podés escribirnos por WhatsApp, llamar al 011 4295 8794 o al 011 4295 8345, o completar el formulario de contacto. Atendemos de lunes a viernes de 10:00 a 16:00.' },
    { pregunta: '¿Trabajan con créditos hipotecarios?', respuesta: 'Sí. Los escribanos integran las nóminas de Banco Nación, Banco Provincia y Banco Hipotecario.' },
    { pregunta: '¿Qué tengo que llevar a la primera consulta?', respuesta: 'Tu DNI y la documentación que tengas del tema. En la página de cada servicio está la lista de documentos que solemos pedir.' },
    { pregunta: '¿Cómo sé cuánto va a costar mi trámite?', respuesta: 'Los gastos dependen del tipo de acto, los valores involucrados y los impuestos que correspondan. Con los datos de tu caso te preparamos un detalle por escrito.' },
  ],
}
