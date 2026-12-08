import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function useAccountStore(name, initial) {
  const { user } = useAuth();
  const key = `cc_workspace_v1_${user?.user_id}_${name}`;
  const [stored, setStored] = useState(() => read(key, initial));
  // A different account must never render the preceding account's records.
  const value = stored.key === key ? stored.value : read(key, initial).value;
  function save(next) {
    const valueToSave = typeof next === "function" ? next(value) : next;
    localStorage.setItem(key, JSON.stringify(valueToSave));
    setStored({ key, value: valueToSave });
  }
  return [value, save];
}
function read(key, initial) {
  try {
    return {
      key,
      value: JSON.parse(localStorage.getItem(key) || "null") ?? initial,
    };
  } catch {
    return { key, value: initial };
  }
}
