import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import { Canvas, FabricImage, filters, Object as FabricObject } from "fabric";
const { Grayscale, Sepia, Invert, Noise, Blur, Contrast, Brightness } = filters;

type SettingsProps = {
  canvas: Canvas | null;
};

type TextProps = {
  text?: string;
  fontSize?: number;
  fontWeight?: string;
  fontStyle?: string;
  underline?: boolean;
  textBackgroundColor?: string;
};

const Settings: React.FC<SettingsProps> = ({ canvas }) => {
  const [selectedElement, setSelectedElement] = useState<FabricObject | null>(
    null
  );
  const [height, setHeight] = useState<string | number>("");
  const [width, setWidth] = useState<string | number>("");
  const [diameter, setDiameter] = useState<string | number>("");
  const [textProps, setTextProps] = useState<TextProps>({});
  const [color, setColor] = useState("");
  const [imageFilters, setImageFilters] = useState<Record<string, boolean>>({
    Grayscale: false,
    Sepia: false,
    Invert: false,
    Noise: false,
    Blur: false,
    Contrast: false,
    Brightness: false,
  });

  const labels: Record<string, string> = {
    rect: "Rectangle",
    circle: "Circle",
    triangle: "Triangle",
    text: "Text",
    image: "Image / Video",
  };

  useEffect(() => {
    if (!canvas) return;

    const handleSelection = (event: any) => {
      handleElementSelection(event.selected[0]);
    };

    const clearSelection = () => {
      setSelectedElement(null);
      clearSettings();
    };

    const updateElement = (event: any) => {
      handleElementSelection(event.target);
    };

    canvas.on("selection:created", handleSelection);
    canvas.on("selection:updated", handleSelection);
    canvas.on("selection:cleared", clearSelection);
    canvas.on("object:modified", updateElement);
    canvas.on("object:scaling", updateElement);

    return () => {
      canvas.off("selection:created", handleSelection);
      canvas.off("selection:updated", handleSelection);
      canvas.off("selection:cleared", clearSelection);
      canvas.off("object:modified", updateElement);
      canvas.off("object:scaling", updateElement);
    };
  }, [canvas]);

  useEffect(() => {
    if (!canvas) return;

    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === "Delete") {
        const active = canvas.getActiveObjects();
        if (active.length) {
          active.forEach((obj) => canvas.remove(obj));
          canvas.discardActiveObject();
          canvas.requestRenderAll();
        }
      }
    };

    document.addEventListener("keydown", handleKeyPress);
    return () => document.removeEventListener("keydown", handleKeyPress);
  }, [canvas]);

  const handleElementSelection = (element: FabricObject | null) => {
    if (!element) return;

    setSelectedElement(element);

    if (element.type === "rect" || element.type === "triangle") {
      setHeight(Math.round((element.height ?? 0) * (element.scaleY ?? 1)));
      setWidth(Math.round((element.width ?? 0) * (element.scaleX ?? 1)));
      setColor((element as any).fill || "");
      setDiameter("");
    } else if (element.type === "circle") {
      setHeight("");
      setWidth("");
      setColor((element as any).fill || "");
      setDiameter(
        Math.round(((element as any).radius ?? 0) * 2 * (element.scaleX ?? 1))
      );
    } else if (element.type === "text") {
      setTextProps({
        ...textProps,
        text: (element as any).text,
        fontSize: (element as any).fontSize,
        fontWeight: (element as any).fontWeight,
        fontStyle: (element as any).fontStyle,
        underline: (element as any).underline,
      });
    }
  };

  const clearSettings = () => {
    setHeight("");
    setWidth("");
    setColor("");
    setDiameter("");
  };

  const handleHeightChange = (e: ChangeEvent<HTMLInputElement>) => {
    const intValue = parseInt(e.target.value.replace(/,/g, ""), 10);
    setHeight(intValue);
    if (
      selectedElement &&
      (selectedElement.type === "rect" ||
        selectedElement.type === "triangle") &&
      intValue >= 10
    ) {
      selectedElement.set({
        height: intValue / (selectedElement.scaleY ?? 1),
      });
      canvas?.renderAll();
    }
  };

  const handleWidthChange = (e: ChangeEvent<HTMLInputElement>) => {
    const intValue = parseInt(e.target.value.replace(/,/g, ""), 10);
    setWidth(intValue);
    if (
      selectedElement &&
      (selectedElement.type === "rect" ||
        selectedElement.type === "triangle") &&
      intValue >= 10
    ) {
      selectedElement.set({
        width: intValue / (selectedElement.scaleX ?? 1),
      });
      canvas?.renderAll();
    }
  };

  const handleDiameterChange = (e: ChangeEvent<HTMLInputElement>) => {
    const intValue = parseInt(e.target.value.replace(/,/g, ""), 10);
    setDiameter(intValue);
    if (
      selectedElement &&
      selectedElement.type === "circle" &&
      intValue >= 10
    ) {
      (selectedElement as any).set({
        radius: intValue / 2 / (selectedElement.scaleX ?? 1),
      });
      canvas?.renderAll();
    }
  };

  const handleTextPropsChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | null,
    type: string,
    value?: any
  ) => {
    const newValue = value !== undefined ? value : e?.target.value;
    setTextProps({
      ...textProps,
      [type]: newValue,
    });
    selectedElement?.set({ [type]: newValue });
    canvas?.renderAll();
  };

  const handleImageFilterChange = (filterType: string) => {
    if (!selectedElement || selectedElement.type !== "image") return;

    const img = selectedElement as FabricImage;
    const i = img.filters?.findIndex((f: any) => f.type === filterType) ?? -1;

    if (i >= 0) {
      setImageFilters({ ...imageFilters, [filterType]: false });
      img.filters?.splice(i, 1);
    } else {
      setImageFilters({ ...imageFilters, [filterType]: true });
      switch (filterType) {
        case "Grayscale":
          img.filters?.push(new Grayscale());
          break;
        case "Sepia":
          img.filters?.push(new Sepia());
          break;
        case "Invert":
          img.filters?.push(new Invert());
          break;
        case "Noise":
          img.filters?.push(new Noise({ noise: 255 }));
          break;
        case "Blur":
          img.filters?.push(new Blur({ blur: 0.5 }));
          break;
        case "Contrast":
          img.filters?.push(new Contrast({ contrast: 0.5 }));
          break;
        case "Brightness":
          img.filters?.push(new Brightness({ brightness: 0.5 }));
          break;
      }
    }
    img.applyFilters();
    canvas?.renderAll();
  };

  const handleColorChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setColor(value);
    if (selectedElement) {
      selectedElement.set({ fill: value });
      canvas?.renderAll();
    }
  };

  return (
    selectedElement &&
    ["rect", "circle", "triangle", "text", "image"].includes(
      selectedElement.type ?? ""
    ) &&
    (selectedElement as any).id !== "crop" && (
      <>
        <label>{labels[selectedElement?.type ?? ""]}</label>
        <hr />
        {["rect", "triangle"].includes(selectedElement.type ?? "") && (
          <>
            <div className="form-field">
              <label>Height</label>
              <input
                type="number"
                value={height}
                onChange={handleHeightChange}
              />
            </div>
            <div className="form-field">
              <label>Width</label>
              <input type="number" value={width} onChange={handleWidthChange} />
            </div>
          </>
        )}
        {selectedElement.type === "circle" && (
          <div className="form-field">
            <label>Radius</label>
            <input
              type="number"
              value={diameter}
              onChange={handleDiameterChange}
            />
          </div>
        )}
        {selectedElement.type === "text" && (
          <>
            <div className="form-field">
              <textarea
                value={textProps.text || ""}
                onChange={(e) => handleTextPropsChange(e, "text")}
              />
            </div>
            <div className="form-field">
              <label>Font Size</label>
              <input
                type="number"
                value={textProps.fontSize || ""}
                onChange={(e) => handleTextPropsChange(e, "fontSize")}
              />
            </div>
            <div className="form-field">
              <button
                onClick={() =>
                  textProps.fontWeight === "bold"
                    ? handleTextPropsChange(null, "fontWeight", "normal")
                    : handleTextPropsChange(null, "fontWeight", "bold")
                }
                className={textProps.fontWeight === "bold" ? "active" : ""}
              >
                <b>B</b>
              </button>
              <button
                onClick={() =>
                  textProps.fontStyle === "italic"
                    ? handleTextPropsChange(null, "fontStyle", "normal")
                    : handleTextPropsChange(null, "fontStyle", "italic")
                }
                className={textProps.fontStyle === "italic" ? "active" : ""}
              >
                <em>I</em>
              </button>
              <button
                onClick={() =>
                  textProps.underline
                    ? handleTextPropsChange(null, "underline", false)
                    : handleTextPropsChange(null, "underline", true)
                }
                className={textProps.underline ? "active" : ""}
              >
                <u>U</u>
              </button>
            </div>
            <div className="form-field">
              <label>Background</label>
              <input
                type="color"
                onChange={(e) =>
                  handleTextPropsChange(e, "textBackgroundColor")
                }
              />
            </div>
          </>
        )}
        {["rect", "circle", "triangle", "text"].includes(
          selectedElement.type ?? ""
        ) && (
          <div className="form-field">
            <label>Color</label>
            <input type="color" value={color} onChange={handleColorChange} />
          </div>
        )}
        {selectedElement.type === "image" &&
          Object.keys(imageFilters).map((filter) => (
            <div className="form-field" key={filter}>
              <label>{filter}</label>
              <input
                type="checkbox"
                checked={imageFilters[filter]}
                onChange={() => handleImageFilterChange(filter)}
              />
            </div>
          ))}
      </>
    )
  );
};

export default Settings;
