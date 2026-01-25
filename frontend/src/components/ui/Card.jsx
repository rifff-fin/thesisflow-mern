const Card = ({
  children,
  className = '',
  padding = 'normal',
  hover = false,
  onClick,
}) => {
  const baseStyles = 'bg-white rounded-xl border border-gray-200 shadow-sm transition-all duration-200';
  
  const paddingStyles = {
    none: '',
    sm: 'p-4',
    normal: 'p-6',
    lg: 'p-8',
  };

  const hoverStyles = hover ? 'hover:shadow-md hover:border-gray-300 cursor-pointer' : '';
  const clickable = onClick ? 'cursor-pointer' : '';

  return (
    <div
      onClick={onClick}
      className={`${baseStyles} ${paddingStyles[padding]} ${hoverStyles} ${clickable} ${className}`}
    >
      {children}
    </div>
  );
};

export default Card;