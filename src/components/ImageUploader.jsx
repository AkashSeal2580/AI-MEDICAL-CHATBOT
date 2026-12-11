import { FileImage, UploadCloud, X } from "lucide-react";
import { useRef, useState } from "react";

export default function ImageUploader({ onFile }) {
  const [preview, setPreview] = useState(null);
  const ref = useRef(null);

  function choose(file) {
    if (!file || !file.type.startsWith("image/")) return;
    setPreview(URL.createObjectURL(file));
    onFile(file);
  }

  return <div className="upload-zone" onClick={() => ref.current?.click()}>
    <input ref={ref} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={e => choose(e.target.files?.[0])}/>
    {preview ? <div className="image-preview">
      <img src={preview} alt="Selected medical image"/>
      <button type="button" onClick={e => {e.stopPropagation(); setPreview(null); onFile(null)}}><X size={18}/></button>
    </div> : <>
      <div className="upload-icon"><UploadCloud size={28}/></div>
      <h3>Upload an image</h3>
      <p>Drag & drop or click to browse</p>
      <span>JPG, PNG or WEBP • Max 3 MB</span>
    </>}
  </div>;
}