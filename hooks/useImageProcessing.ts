
export const useImageProcessing = () => {
  const sliceImageIntoNine = (base64: string): Promise<string[]> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const cols = 3, rows = 3;
        const slices: string[] = [];
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { alpha: false, desynchronized: true });
        if (!ctx) return reject(new Error("Canvas Error"));

        const sw = img.width / cols;
        const sh = img.height / rows;

        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const sx = Math.round(c * sw);
            const sy = Math.round(r * sh);
            const cw = Math.round((c + 1) * sw) - sx;
            const ch = Math.round((r + 1) * sh) - sy;
            canvas.width = cw;
            canvas.height = ch;
            ctx.drawImage(img, sx, sy, cw, ch, 0, 0, cw, ch);
            slices.push(canvas.toDataURL('image/png', 0.95));
          }
        }
        resolve(slices);
      };
      img.onerror = () => reject(new Error("Image Load Error"));
      img.src = base64;
    });
  };

  return { sliceImageIntoNine };
};
