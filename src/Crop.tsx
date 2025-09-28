import { Rect, Canvas, Object as FabricObject } from "fabric";
import { Crop as CropIcon } from "lucide-react";

type CropProps = {
  canvas: Canvas | null;
  onFramesUpdated: () => void;
};

const Crop: React.FC<CropProps> = ({ canvas, onFramesUpdated }) => {
  const addFrameToCanvas = () => {
    if (!canvas) return;

    const frameName = `Shapix ${canvas.getObjects("rect").length + 1}`;

    const frame = new Rect({
      id: "crop",
      name: frameName,
      left: 100,
      top: 100,
      height: 200,
      width: 200,
      fill: "transparent",
      stroke: "#000",
      strokeWidth: 1,
      evented: true,
      selectable: true,
      strokeDashArray: [10, 5],
    });

    canvas.add(frame);
    canvas.renderAll();

    const maintainStrokeWidth = (object: FabricObject) => {
      const scaleX = object.scaleX || 1;
      const scaleY = object.scaleY || 1;

      object.set({
        width: (object.width || 0) * scaleX,
        height: (object.height || 0) * scaleY,
        scaleX: 1,
        scaleY: 1,
        strokeWidth: 1,
      });

      object.setCoords();
    };

    frame.on("scaling", () => {
      maintainStrokeWidth(frame);
      canvas.renderAll();
    });

    frame.on("modified", () => {
      maintainStrokeWidth(frame);
      canvas.renderAll();
    });

    onFramesUpdated();
  };

  return (
    <button onClick={addFrameToCanvas}>
      <CropIcon color="#FFF" />
    </button>
  );
};

export default Crop;
