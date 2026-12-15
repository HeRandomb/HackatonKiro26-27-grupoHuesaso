/*
 * TEXTOS LEGALES EDITABLES (orientativos; no sustituyen asesoramiento jurídico).
 * Marcadores {{...}} disponibles en el certificado:
 *   {{entityName}} {{entityNif}} {{entityAddress}} {{entityRegistry}}
 *   {{donorName}} {{donorNif}} {{donorAddress}}
 *   {{amount}} {{donationDate}} {{paymentMethod}} {{issuePlace}} {{issueDate}}
 * Cada elemento de `paragraphs` se muestra como un párrafo del certificado.
 */
(function (global) {
  'use strict';

  global.LegalTemplate = {
    certificate: {
      title: 'Certificado de donativo',
      subtitle: 'Artículo 24 de la Ley 49/2002, de 23 de diciembre, de régimen fiscal de las entidades sin fines lucrativos y de los incentivos fiscales al mecenazgo',
      paragraphs: [
        '{{entityName}}, con NIF {{entityNif}} y domicilio en {{entityAddress}}{{entityRegistry}}, CERTIFICA que ha recibido de {{donorName}}, con NIF {{donorNif}} y domicilio fiscal en {{donorAddress}}, un donativo dinerario de {{amount}} con fecha {{donationDate}}, mediante {{paymentMethod}}.',
        'La entidad donataria se encuentra incluida entre las entidades beneficiarias del mecenazgo a los efectos previstos en el artículo 16 de la Ley 49/2002, de 23 de diciembre.',
        'La entidad destinará el donativo al cumplimiento de sus fines específicos.',
        'La donación tiene carácter irrevocable, sin perjuicio de lo previsto en las normas imperativas civiles que regulan la revocación de donaciones.'
      ],
      closing: 'Y para que conste y surta los efectos oportunos ante la Administración tributaria, se expide el presente certificado en {{issuePlace}}, a {{issueDate}}.',
      signatureLabel: 'Firma y sello de la entidad'
    },

    paymentMethods: {
      transfer: 'transferencia bancaria',
      card: 'tarjeta',
      cash: 'efectivo',
      directDebit: 'domiciliación bancaria',
      other: 'otro medio de pago'
    },

    legalNotice: {
      title: 'Aviso legal',
      paragraphs: [
        'BORRADOR ORIENTATIVO. Este texto es una plantilla y debe ser revisado por la entidad antes de su uso real.',
        'Esta aplicación es un prototipo de demostración para gestionar donaciones y emitir certificados. Titular: la entidad indicada en la ficha de entidad. Todos los datos de ejemplo son ficticios.',
        'El prototipo se ofrece «tal cual», sin garantías. Los certificados generados deben ser revisados por la entidad antes de su emisión.'
      ]
    },

    privacy: {
      title: 'Política de privacidad',
      paragraphs: [
        'BORRADOR ORIENTATIVO. Debe ser revisado por la entidad antes de su uso real.',
        'Responsable: la entidad indicada en la ficha de entidad. Finalidad: gestionar donaciones y emitir certificados fiscales (art. 24 Ley 49/2002). Base jurídica: obligación legal y relación con el donante. Conservación: durante los plazos fiscales aplicables.',
        'Datos tratados: identificación, NIF, domicilio fiscal e importes donados. Solo los necesarios para el certificado.',
        'Destinatarios: Administración tributaria cuando proceda (p. ej. modelo 182). Derechos: acceso, rectificación, supresión, oposición, limitación y portabilidad, dirigiéndose a la entidad.',
        'En este prototipo los datos se guardan únicamente en el navegador de quien lo usa (localStorage); no se envían a ningún servidor.'
      ]
    },

    // Información básica (RGPD) y consentimiento mostrados en el alta de donantes
    donorForm: {
      basicInfo: 'Información básica sobre protección de datos: Responsable: la entidad. Finalidad: gestionar donaciones y emitir certificados fiscales. Base jurídica: consentimiento y obligación legal. Destinatarios: Administración tributaria. Derechos: acceso, rectificación, supresión y otros, ante la entidad.',
      consent: 'La persona donante ha sido informada y consiente el tratamiento de sus datos para esta finalidad.'
    }
  };
})(window);
