export default function PageHeader({title,desc,bred,page}){


    return <>
        <div className="page-header">
            <div className="row align-items-end">
                <div className="col-lg-8">
                    <div className="page-header-title">
                        <i className="ik ik-credit-card bg-blue"></i>
                        <div className="d-inline">
                            <h5>{title}</h5>
                            <span>{desc}</span>
                        </div>
                    </div>
                </div>
                <div className="col-lg-4">
                    <nav className="breadcrumb-container" aria-label="breadcrumb">
                        <ol className="breadcrumb">
                            <li className="breadcrumb-item">
                                <a href="#"><i className="ik ik-home"></i></a>
                            </li>
                            <li className="breadcrumb-item">
                                <a href="#">{bred}</a>
                            </li>
                            <li className="breadcrumb-item active" aria-current="page">{page}</li>
                        </ol>
                    </nav>
                </div>
            </div>
        </div>
    </>
}
