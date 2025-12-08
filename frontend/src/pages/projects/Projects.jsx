// Projects.jsx
import { ProjectsProvider } from "../../context/ProjectsContext";
import PageHeader from "../../layoutes/admin/PageHeader";
import ProjectsList from "./ProjectsList.JSX";


export default function Projects(){


    return (

        <>
            <ProjectsProvider>
                <PageHeader title="Projects" desc="Gestion des Projects" bred="Projects" page="Listes des Projects"/>
                <div className="row">
                    <div className="col-md-12">
                        {<ProjectsList/>}
                    </div>
                </div>
            </ProjectsProvider>
        </>
    )
}
