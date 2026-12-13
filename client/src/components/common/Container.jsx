export function Container({ as: Component = 'div', className = '', children }) {
  return (
    <Component className={`mx-auto w-full max-w-[1360px] px-5 md:px-8 ${className}`}>
      {children}
    </Component>
  );
}
