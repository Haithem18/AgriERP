export const loadArabicFont = async (doc) => {
  const res = await fetch("/fonts/Amiri-Regular.ttf");
  const buffer = await res.arrayBuffer();

  const base64 = btoa(
    new Uint8Array(buffer).reduce(
      (data, byte) => data + String.fromCharCode(byte),
      ""
    )
  );

  doc.addFileToVFS("Amiri.ttf", base64);
  doc.addFont("Amiri.ttf", "Amiri", "normal");
  doc.setFont("Amiri");
};
