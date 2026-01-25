const Input = ({
  label,
  type = 'text',
  id,
  name,
  value,
  onChange,
  placeholder,
  required = false,
  disabled = false,
  error,
  hint,
  icon: Icon,
  maxLength,
  rows,
  className = '',
}) => {
  const isTextarea = type === 'textarea';
  const Component = isTextarea ? 'textarea' : 'input';

  const baseStyles = 'w-full px-4 py-2.5 text-gray-900 bg-white border border-gray-300 rounded-lg transition-all duration-200 focus:outline-hidden focus:ring-3 focus:ring-blue-500/50 focus:border-blue-500 disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed';
  
  const errorStyles = error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/50' : '';
  const iconPadding = Icon ? 'pl-11' : '';

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className="relative">
        {Icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <Icon size={20} />
          </div>
        )}

        <Component
          type={type}
          id={id}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          maxLength={maxLength}
          rows={rows}
          className={`${baseStyles} ${errorStyles} ${iconPadding}`}
        />

        {maxLength && value && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
            {value.length}/{maxLength}
          </div>
        )}
      </div>

      {hint && !error && (
        <p className="mt-1.5 text-sm text-gray-500">{hint}</p>
      )}

      {error && (
        <p className="mt-1.5 text-sm text-red-600">{error}</p>
      )}
    </div>
  );
};

export default Input;