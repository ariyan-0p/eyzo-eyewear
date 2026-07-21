import './WhatsAppFloat.css'

// Update this number any time — international format, no '+' or spaces
const WHATSAPP_NUMBER = '919885370770'
const WHATSAPP_MESSAGE = 'Hello Eyzo — I have a question about your eyewear.'

export default function WhatsAppFloat() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`
  return (
    <a
      href={href}
      className="whatsapp-float"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
        <path
          fill="currentColor"
          d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.4-.545-.484-1.146-1.205-1.46-1.854-.046-.094-.07-.176-.07-.255 0-.213.279-.466.467-.6.184-.135.366-.225.473-.428.043-.083.07-.158.07-.252 0-.094-.062-.196-.124-.32-.183-.367-.366-.733-.55-1.1-.183-.367-.366-.733-.549-1.1l-.07-.142c-.062-.124-.124-.196-.236-.32-.08-.094-.16-.196-.244-.196h-.78c-.124 0-.366.018-.55.18a3.18 3.18 0 0 0-.94 2.367c0 1.4.95 2.778 1.087 2.961 1.504 1.985 3.005 3.487 5.054 4.236.366.124.71.198 1.087.235.366.05.762 0 1.087-.075.314-.075.95-.388 1.087-.764.124-.34.124-.633.087-.764-.043-.124-.166-.196-.349-.292z M27 16c0-6.075-4.925-11-11-11S5 9.925 5 16c0 1.957.508 3.802 1.4 5.404L5 27l5.704-1.392A10.954 10.954 0 0 0 16 27c6.075 0 11-4.925 11-11zm-2 0c0 4.968-4.032 9-9 9-1.7 0-3.298-.473-4.66-1.297l-3.34.82.835-3.275A8.954 8.954 0 0 1 7 16c0-4.968 4.032-9 9-9s9 4.032 9 9z"
        />
      </svg>
      <span className="whatsapp-float-tooltip">Chat with us</span>
    </a>
  )
}
