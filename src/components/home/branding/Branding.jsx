import React from "react"

const Branding = () => {
    const data = [
        {
            heading: "Programming Languages",
            desc: "Python, JavaScript, C#, Java, R, MATLAB"
        },
        {
            heading: "Frontend Development",
            desc: "React.js, HTML5, CSS3, JQuery, JavaScript, Bootstrap"
        },
        {
            heading: "Backend Development & Cloud",
            desc: "Node.js, Flask, .NET, AWS, MySQL, SQLite"
        },
        {
            heading: "Machine Learning & Computer Vision",
            desc: "Computer Vision, CNN, PyTorch, OpenCV"
        },
        {
            heading: "Project Management",
            desc: "Team Leadership, Project Planning, Agile, Project Documentation"
        },
        {
            heading: "Soft Skills",
            desc: "Communication, Problem-solving, Agile Methodology, Team Collaboration"
        },
    ]
    return (
        <section className="portfolio-section" aria-labelledby="skills-title">
            <h2 id="skills-title">Skills</h2>
            <div className="skills-grid">
                {data.map((value) => (
                    <div className="portfolio-card" key={value.heading}>
                        <h3>{value.heading}</h3>
                        <ul className="skill-tags" aria-label={value.heading}>{value.desc.split(", ").map(skill => <li className="skill-tag" key={skill}>{skill}</li>)}</ul>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default Branding
