import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import { Canvas } from "fabric";

type CanvasSettingsProps = {
  canvas: Canvas | null;
};

const CanvasSettings: React.FC<CanvasSettingsProps> = ({ canvas }) => {
  const [canvasHeight, setCanvasHeight] = useState<number>(500);
  const [canvasWidth, setCanvasWidth] = useState<number>(500);

  useEffect(() => {
    if (canvas) {
      canvas.setWidth(canvasWidth);
      canvas.setHeight(canvasHeight);
      canvas.renderAll();
    }
  }, [canvasHeight, canvasWidth, canvas]);

  const handleWidthChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/,/g, "");
    const intValue = parseInt(value, 10);
    if (intValue >= 0) {
      setCanvasWidth(intValue);
    }
  };

  const handleHeightChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/,/g, "");
    const intValue = parseInt(value, 10);
    if (intValue >= 0) {
      setCanvasHeight(intValue);
    }
  };

  return (
    <>
      <label>Canvas</label>
      <hr />
      <div className="form-field">
        <label>Height</label>
        <input
          type="number"
          value={canvasHeight}
          onChange={handleHeightChange}
        />
      </div>
      <div className="form-field">
        <label>Width</label>
        <input type="number" value={canvasWidth} onChange={handleWidthChange} />
      </div>
    </>
  );
};

export default CanvasSettings;
