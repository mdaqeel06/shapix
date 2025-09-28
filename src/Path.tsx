import { useEffect } from "react";
import { Canvas, PencilBrush } from "fabric";
import { Brush } from "lucide-react";

type PathProps = {
  canvas: Canvas | null;
  enable: boolean;
  setEnable: (enable: boolean) => void;
  color?: string;
  width?: number;
};

const Path: React.FC<PathProps> = ({
  canvas,
  enable,
  setEnable,
  color = "#ff0000",
  width = 4,
}) => {
  useEffect(() => {
    if (!canvas) return;

    // Ensure a freeDrawingBrush exists. If not, try to create one.
    const ensureBrush = () => {
      if (!canvas.freeDrawingBrush) {
        if (typeof PencilBrush === "function") {
          canvas.freeDrawingBrush = new PencilBrush(canvas);
        } else {
          // Fallback: toggle drawing mode and hope Fabric creates a default brush
          canvas.isDrawingMode = true;
          if (!canvas.freeDrawingBrush) {
            console.error(
              "DrawingLayer: fabric.PencilBrush not found and freeDrawingBrush is undefined."
            );
            return false;
          }
        }
      }
      return true;
    };

    if (!ensureBrush()) return;

    // Safely set brush properties
    try {
      if (canvas.freeDrawingBrush) {
        canvas.freeDrawingBrush.color = color;
        canvas.freeDrawingBrush.width = width;
      }
    } catch (err) {
      console.error("DrawingLayer: failed setting brush properties:", err);
    }

    // Enable / disable drawing mode
    canvas.isDrawingMode = !!enable;
    canvas.defaultCursor = enable ? "crosshair" : "default";

    // Cleanup
    return () => {
      if (canvas) {
        canvas.isDrawingMode = false;
        canvas.defaultCursor = "default";
      }
    };
  }, [canvas, color, width, enable]);

  return (
    <button onClick={() => setEnable(!enable)}>
      <Brush color={enable ? "#17d6f8" : "#FFF"} />
    </button>
  );
};

export default Path;
