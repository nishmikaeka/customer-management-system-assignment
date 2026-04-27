import { useState } from 'react';

interface TagInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  isPhoneNumber?: boolean;
}

export default function TagInput({ 
  value = [], 
  onChange, 
  placeholder = 'Type and press Enter',
  isPhoneNumber = true 
}: TagInputProps) {
  const [input, setInput] = useState('');

  const add = () => {
    const trimmed = input.trim();
    if (trimmed && !value.includes(trimmed)) {
      // Final length check before adding as tag
      if (isPhoneNumber && (trimmed.length < 7 || trimmed.length > 15)) {
        return; // Alternatively, show a toast or local error
      }
      onChange([...value, trimmed]);
    }
    setInput('');
  };

  const remove = (tag: string) => onChange(value.filter((t) => t !== tag));

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      add();
    } else if (e.key === 'Backspace' && !input && value.length) {
      remove(value[value.length - 1]);
    }
    
    // Blocking non-phone characters in real-time
    if (isPhoneNumber) {
      const allowed = /[0-9+\-() ]/;
      if (e.key.length === 1 && !allowed.test(e.key)) {
        e.preventDefault();
      }
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    // Strict length limit for phone numbers
    if (isPhoneNumber && val.length > 15) {
      val = val.substring(0, 15);
    }
    setInput(val);
  };

  return (
    <div className="tag-input-wrapper" onClick={() => document.getElementById('tag-input-field')?.focus()}>
      {value.map((tag) => (
        <span key={tag} className="tag">
          {tag}
          <button type="button" onClick={() => remove(tag)}>×</button>
        </span>
      ))}
      <input
        id="tag-input-field"
        className="tag-input"
        value={input}
        onChange={handleInputChange}
        onKeyDown={handleKey}
        onBlur={add}
        placeholder={value.length === 0 ? placeholder : ''}
        autoComplete="tel"
      />
    </div>
  );
}
