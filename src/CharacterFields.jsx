import { Field } from "./ui.jsx";

const FIELDS = [["name", "Tên", 60], ["role", "Vai trò trong truyện", 80], ["origin", "Thân phận, tuổi", 150], ["bio", "Tính cách, ngoại hình", 500], ["goal", "Mục tiêu, bí mật", 300]];

export default function CharacterFields({ value, onChange, onRemove }) {
  return (
    <details className="item" open={!value.name}>
      <summary>{value.name || "Nhân vật mới"}{value.role ? `, ${value.role}` : ""}</summary>
      {FIELDS.map(([key, label, max]) => (
        <Field key={key} area={max > 200} max={max} label={label} value={value[key] || ""} onChange={(v) => onChange({ ...value, [key]: v })} />
      ))}
      <button className="ghost" onClick={onRemove}>Xoá nhân vật</button>
    </details>
  );
}
