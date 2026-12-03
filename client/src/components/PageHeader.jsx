export default function PageHeader({
  breadcrumb = 'Dashboard',
  title,
  description,
  action,
  className = '',
}) {
  return (
    <header className={`mb-6 grid min-h-46 grid-cols-[minmax(0,1fr)_auto] grid-rows-[24px_58px_53px] gap-x-6 gap-y-2 pt-6 max-[700px]:mb-4 max-[700px]:h-fit max-[700px]:grid-cols-1 ${action ? 'max-[700px]:grid-rows-[24px_auto_auto_auto]' : 'max-[700px]:grid-rows-[24px_auto]'} max-[700px]:gap-y-4 max-[700px]:pt-4 ${className}`.trim()}>
      <p className="col-span-2 row-start-1 m-0 min-h-6 min-w-0 truncate text-base font-semibold uppercase tracking-wide text-text max-[700px]:col-span-1">
        {breadcrumb}
      </p>
      <h1 className="col-start-1 row-start-2 m-0 h-fit min-w-0 text-5xl font-semibold leading-tight tracking-tight text-body max-[700px]:row-start-2 max-[700px]:text-3xl">
        {title}
      </h1>
      <p className="col-span-2 row-start-3 m-0 min-h-14 max-w-205 text-xl leading-7 text-text max-[700px]:col-span-1 max-[700px]:row-start-3 max-[700px]:min-h-6 max-[700px]:overflow-hidden max-[700px]:text-base max-[700px]:leading-6 max-[700px]:line-clamp-2">
        {description || '\u00a0'}
      </p>
      {action ? (
        <div className="col-start-2 row-start-2 self-center max-[700px]:col-start-1 max-[700px]:row-start-4 max-[700px]:self-start">
          {action}
        </div>
      ) : null}
    </header>
  )
}
