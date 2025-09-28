import { useState, useEffect, useRef } from "react";
import { Canvas, Rect, Circle, Triangle, FabricText } from "fabric";
import CanvasSettings from "./CanvasSettings";
import Settings from "./Settings";
import Path from "./Path";
import Image from "./Image";
import Video from "./Video";
import Crop from "./Crop";
import CropSettings from "./CropSettings";
import {
  Square,
  Circle as CircleIcon,
  Triangle as TriangleIcon,
  Type,
  Download,
} from "lucide-react";
import "./App.css";

type PathSettings = {
  width: number;
  color: string;
};

const App: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [canvas, setCanvas] = useState<Canvas | null>(null);
  const [refreshKey, setRefreshKey] = useState<number>(0);
  const [enablePath, setEnablePath] = useState<boolean>(false);
  const [pathSettings, setPathSettings] = useState<PathSettings>({
    width: 4,
    color: "#000",
  });

  useEffect(() => {
    if (canvasRef.current) {
      const initCanvas = new Canvas(canvasRef.current, {
        height: 500,
        width: 500,
      });

      initCanvas.backgroundColor = "#fff";
      initCanvas.renderAll();

      setCanvas(initCanvas);

      return () => {
        initCanvas.dispose();
      };
    }
  }, []);

  const addElement = (type: "rect" | "circle" | "triangle" | "text") => {
    if (canvas) {
      switch (type) {
        case "rect": {
          const rect = new Rect({
            top: 50,
            left: 50,
            height: 100,
            width: 100,
            fill: "#ce1ad2",
          });
          canvas.add(rect);
          break;
        }
        case "circle": {
          const circle = new Circle({
            top: 50,
            left: 50,
            radius: 50,
            fill: "#5e6ced",
          });
          canvas.add(circle);
          break;
        }
        case "triangle": {
          const triangle = new Triangle({
            top: 50,
            left: 50,
            height: 100,
            width: 100,
            fill: "#9dad04",
          });
          canvas.add(triangle);
          break;
        }
        case "text": {
          const text = new FabricText("Hello World!", {
            top: 50,
            left: 50,
          });
          canvas.add(text);
          break;
        }
      }
    }
  };

  const handleFramesUpdated = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleImageDownload = () => {
    if (!canvas) return;

    const dataURL = canvas.toDataURL({
      left: 0,
      top: 0,
      width: canvas.getWidth(),
      height: canvas.getHeight(),
      format: "png",
    } as any);

    const link = document.createElement("a");
    link.href = dataURL;
    link.download = `Shapix.png`;
    link.click();
  };

  return (
    <>
      <div className="elements">
        <button onClick={() => addElement("rect")}>
          <Square color="#FFF" />
        </button>
        <button onClick={() => addElement("circle")}>
          <CircleIcon color="#FFF" />
        </button>
        <button onClick={() => addElement("triangle")}>
          <TriangleIcon color="#FFF" />
        </button>
        <button onClick={() => addElement("text")}>
          <Type color="#FFF" />
        </button>
        <Path
          canvas={canvas}
          enable={enablePath}
          setEnable={setEnablePath}
          width={pathSettings.width}
          color={pathSettings.color}
        />
        <Image canvas={canvas} canvasRef={canvasRef} />
        <Video canvas={canvas} canvasRef={canvasRef} />
        <Crop canvas={canvas} onFramesUpdated={handleFramesUpdated} />
      </div>

      <canvas ref={canvasRef}></canvas>

      <div className="settings">
        <CanvasSettings canvas={canvas} />
        <Settings canvas={canvas} />
        {enablePath && (
          <>
            <label>Path</label>
            <hr />
            <div className="form-field">
              <label>Width</label>
              <input
                type="number"
                value={pathSettings.width}
                min={1}
                max={10}
                onChange={(e) =>
                  setPathSettings({
                    ...pathSettings,
                    width: Number(e.target.value),
                  })
                }
              />
            </div>
            <div className="form-field">
              <label>Color</label>
              <input
                type="color"
                value={pathSettings.color}
                onChange={(e) =>
                  setPathSettings({
                    ...pathSettings,
                    color: e.target.value,
                  })
                }
              />
            </div>
          </>
        )}
      </div>

      <header>
        <img src="/logo-1.png" width={"25px"} />
        <h1>Shapix</h1>
      </header>
      <div id="video-control"></div>
      <div id="image-control">
        <CropSettings canvas={canvas} refreshKey={refreshKey} />
        <button onClick={handleImageDownload}>
          <Download color={"#fff"} /> Download Image
        </button>
      </div>
      <footer>
        Designed & Developed by
        <br />
        <b>Mohammed Aqeel</b>
      </footer>
    </>
  );
};

export default App;
