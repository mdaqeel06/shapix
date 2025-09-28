import { useRef } from "react";
import type { ChangeEvent } from "react";
import { Canvas, FabricImage } from "fabric";
import { Image as ImageIcon } from "lucide-react";

type ImageUploadProps = {
  canvas: Canvas;
};

const ImageUpload: React.FC<ImageUploadProps> = ({ canvas }) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // make a blob URL for the file
      const url = URL.createObjectURL(file);

      // create an <img> element
      const imgEl = document.createElement("img");
      imgEl.src = url;
      imgEl.crossOrigin = "anonymous";

      imgEl.onload = () => {
        const canvasHeight = canvas.getHeight();
        const canvasWidth = canvas.getWidth();

        const scale = Math.min(
          canvasWidth / imgEl.width,
          canvasHeight / imgEl.height
        );

        const fabricImg = new FabricImage(imgEl, {
          left: 50,
          top: 50,
          scaleX: scale,
          scaleY: scale,
        });

        canvas.add(fabricImg);
        canvas.renderAll();

        // cleanup
        URL.revokeObjectURL(url);
      };

      imgEl.onerror = (err) => {
        console.error("Image load error:", err);
      };
    }
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        style={{ display: "none" }}
        accept="image/*"
        onChange={handleImageUpload}
      />
      <button onClick={() => fileInputRef.current?.click()}>
        <ImageIcon color="#FFF" />
      </button>
    </>
  );
};

export default ImageUpload;
