export default function Button({ href, variant = 'primary', children, ...props }) {
  const className = `btn btn-${variant}`
  if (href === '') return <button className={className} disabled title="Link belum tersedia">{children}</button>
  if (!href) return <button className={className} {...props}>{children}</button>
  const external = href.startsWith('http')
  return (
    <a className={className} href={href} {...(external && { target: '_blank', rel: 'noreferrer' })} {...props}>
      {children}
    </a>
  )
}
