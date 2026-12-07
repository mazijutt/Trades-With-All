/*
 * Compress an image file in the browser and return a JPEG data URL.
 * Keeps uploads small enough for the API (base64 in MongoDB).
 */
export function compressImage(
  file,
  { maxSize = 1000, quality = 0.78, maxBytes = 8 * 1024 * 1024 } = {}
) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No image selected.'));
      return;
    }

    if (!file.type || !file.type.startsWith('image/')) {
      reject(new Error('Please upload an image file.'));
      return;
    }

    if (file.size > maxBytes) {
      reject(
        new Error(
          `Image must be smaller than ${Math.round(maxBytes / (1024 * 1024))}MB.`
        )
      );
      return;
    }

    const reader = new FileReader();

    reader.onerror = () => reject(new Error('Could not read the image.'));

    reader.onload = () => {
      const img = new Image();

      img.onerror = () => reject(new Error('Could not load the image.'));

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxSize || height > maxSize) {
          if (width >= height) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          } else {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        resolve(canvas.toDataURL('image/jpeg', quality));
      };

      img.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}
