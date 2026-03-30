import { jsPDF } from 'jspdf';

import hindRegularBase64 from '../assets/fonts/Hind-Regular.ttf.base64.txt?raw';
import hindBoldBase64 from '../assets/fonts/Hind-Bold.ttf.base64.txt?raw';

export const PDF_UNICODE_FONT_FAMILY = 'Hind' as const;

export const ensureNepaliUnicodeFont = (doc: jsPDF) => {
  const anyDoc = doc as any;
  const fontList: Record<string, unknown> | undefined =
    typeof anyDoc.getFontList === 'function' ? anyDoc.getFontList() : undefined;

  if (fontList?.[PDF_UNICODE_FONT_FAMILY]) {
    doc.setFont(PDF_UNICODE_FONT_FAMILY, 'normal');
    return;
  }

  doc.addFileToVFS('Hind-Regular.ttf', hindRegularBase64);
  doc.addFont('Hind-Regular.ttf', PDF_UNICODE_FONT_FAMILY, 'normal');

  doc.addFileToVFS('Hind-Bold.ttf', hindBoldBase64);
  doc.addFont('Hind-Bold.ttf', PDF_UNICODE_FONT_FAMILY, 'bold');

  doc.setFont(PDF_UNICODE_FONT_FAMILY, 'normal');
};

