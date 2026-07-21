import { Link } from 'react-router-dom'

/**
 * Drop-in replacement for <Link> that gracefully handles:
 *   - internal paths starting with '/'  → <Link to>
 *   - external URLs (http(s):// or //)  → <a target="_blank">
 *   - admin typos missing leading slash (e.g. "shop?brand=x") → normalised to "/shop?brand=x"
 *   - empty / missing values             → renders a non-navigating <span> so the markup doesn't break
 */
export default function SmartLink({ to, children, fallback = '/shop', ...rest }) {
  const raw = (to || '').trim()

  // Nothing → use the fallback path
  if (!raw) {
    return <Link to={fallback} {...rest}>{children}</Link>
  }

  // External URL → real <a>
  if (/^https?:\/\//i.test(raw) || raw.startsWith('//')) {
    return (
      <a href={raw} target="_blank" rel="noopener noreferrer" {...rest}>
        {children}
      </a>
    )
  }

  // Anchor on same page
  if (raw.startsWith('#')) {
    return <a href={raw} {...rest}>{children}</a>
  }

  // Internal: normalise to start with '/'
  const normalised = raw.startsWith('/') ? raw : '/' + raw
  return <Link to={normalised} {...rest}>{children}</Link>
}
