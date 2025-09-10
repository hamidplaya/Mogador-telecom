import { useAuth } from "../context/AuthContext";

export default function Dashboard(){

    const { user } = useAuth();

    return <>
        <div>
            <div className="row clearfix">
                <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget">
                    <div className="widget-body">
                    <div className="d-flex justify-content-between align-items-center">
                        <div className="state">
                        <h6>Bookmarks</h6>
                        <h2>1,410</h2>
                        </div>
                        <div className="icon">
                        <i className="ik ik-award" />
                        </div>
                    </div>
                    <small className="text-small mt-10 d-block">6% higher than last month</small>
                    </div>
                    <div className="progress progress-sm">
                    <div className="progress-bar bg-danger" role="progressbar" aria-valuenow={62} aria-valuemin={0} aria-valuemax={100} style={{width: '62%'}} />
                    </div>
                </div>
                </div>
                <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget">
                    <div className="widget-body">
                    <div className="d-flex justify-content-between align-items-center">
                        <div className="state">
                        <h6>Likes</h6>
                        <h2>41,410</h2>
                        </div>
                        <div className="icon">
                        <i className="ik ik-thumbs-up" />
                        </div>
                    </div>
                    <small className="text-small mt-10 d-block">61% higher than last month</small>
                    </div>
                    <div className="progress progress-sm">
                    <div className="progress-bar bg-success" role="progressbar" aria-valuenow={78} aria-valuemin={0} aria-valuemax={100} style={{width: '78%'}} />
                    </div>
                </div>
                </div>
                <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget">
                    <div className="widget-body">
                    <div className="d-flex justify-content-between align-items-center">
                        <div className="state">
                        <h6>Events</h6>
                        <h2>410</h2>
                        </div>
                        <div className="icon">
                        <i className="ik ik-calendar" />
                        </div>
                    </div>
                    <small className="text-small mt-10 d-block">Total Events</small>
                    </div>
                    <div className="progress progress-sm">
                    <div className="progress-bar bg-warning" role="progressbar" aria-valuenow={31} aria-valuemin={0} aria-valuemax={100} style={{width: '31%'}} />
                    </div>
                </div>
                </div>
                <div className="col-lg-3 col-md-6 col-sm-12">
                <div className="widget">
                    <div className="widget-body">
                    <div className="d-flex justify-content-between align-items-center">
                        <div className="state">
                        <h6>Comments</h6>
                        <h2>41,410</h2>
                        </div>
                        <div className="icon">
                        <i className="ik ik-message-square" />
                        </div>
                    </div>
                    <small className="text-small mt-10 d-block">Total Comments</small>
                    </div>
                    <div className="progress progress-sm">
                    <div className="progress-bar bg-info" role="progressbar" aria-valuenow={20} aria-valuemin={0} aria-valuemax={100} style={{width: '20%'}} />
                    </div>
                </div>
                </div>
            </div>
            <div className="card">
                <div className="card-header row">

                {user && (<div className="col col-sm-6">
                    <div className="card-search with-adv-search dropdown">
                    <h1>USER : {user.name}</h1>
                    <p> id : {user.id}</p>
                    <p> created_at : {user.created_at}</p>
                    <p> email : {user.email}</p>
                    <p> email_verified_at : {user.email_verified_at}</p>
                    <p> updated_at : {user.updated_at}</p>
                    </div>
                </div>)}

                </div>
                <div className="card-body p-0">
                DFSDFSDF
                </div>
            </div>
        </div>


    </>
}
