export default function PageHeader({ breadcrumb = 'Dashboard', title, description, action }) {
  return (
    <header className="page-header mb-6 flex min-h-28 items-end justify-between gap-6 max-[700px]:flex-col max-[700px]:items-start max-[600px]:flex-col max-[600px]:items-stretch">
      <div>
        <p className="page-breadcrumb mb-2 text-base font-medium text-text">{breadcrumb}</p>
        <h1 className="page-title mb-2 text-5xl font-semibold leading-tight tracking-tight">{title}</h1>
        {description ? <p className="page-description m-0 max-w-[820px] text-xl leading-relaxed text-text">{description}</p> : null}
      </div>
      {action ? <div className="page-header__action shrink-0 pb-1 max-[700px]:w-full">{action}</div> : null}
    </header>
  )
}
