export default function Modal({ title, onClose, children }) {
  return (
    <div className="backdrop">
      <div className="dialog" role="dialog" aria-label={title}>
        <div className="head"><h3 className="m-0">{title}</h3><button className="btn-close ms-auto" aria-label="Close" onClick={onClose} /></div>
        {children}
      </div>
    </div>);
}
