// the navy title band at the top of a page
const PageHead = ({ title, children }) => (
  <div className="page-head">
    <div className="container">
      <h1>{title}</h1>
      {children}
    </div>
  </div>
)

export default PageHead
