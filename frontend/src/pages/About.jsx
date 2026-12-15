
import {
 

  GraduationCap,
  Code2,
  Target,
  BriefcaseBusiness,
} from "lucide-react";

function About() {
  const skills = [
    "JavaScript",
    "React",
    "Tailwind CSS",
    "Node.js",
    "Express.js",
    "MongoDB",
    "Git & GitHub",
    "REST APIs",
  ];

  return (
    <div className="space-y-8 pb-10">
      <div>
        <p className="text-sm font-semibold text-blue-500">
          GET TO KNOW THE DEVELOPER
        </p>
        <h1 className="mt-2 text-3xl font-bold">
          About Us
        </h1>
        <p className="mt-2 text-slate-500">
          The person behind the Forex Trading Journal.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6 md:p-10">
        <div className="grid items-center gap-8 md:grid-cols-[260px_1fr]">
          <img
            src="/profile.jpg"
            alt="Mintesnot Derib"
            className="mx-auto aspect-square w-full max-w-[260px] rounded-2xl object-cover"
          />

          <div>
            <p className="font-semibold text-blue-400">
              SOFTWARE ENGINEERING STUDENT
            </p>

            <h2 className="mt-3 text-3xl font-bold text-white">
              Mintesnot Derib
            </h2>

            <p className="mt-5 leading-7 text-slate-300">
              Hello! I'm Mintesnot, a fourth-year Software
              Engineering student at Bahir Dar University.
              I enjoy programming, solving problems, and
              building useful software applications.
            </p>

            <p className="mt-4 leading-7 text-slate-300">
              I'm passionate about full-stack web development
              and artificial intelligence. My goal is to
              become a skilled software developer and build
              technology that makes a positive difference.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href="https://github.com/mintesnotderib"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-white hover:bg-blue-700"
              >
                <Code2 size={18} />
                GitHub
              </a>

              <a
                href="https://www.linkedin.com/in/mintesnot-derib/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 rounded-lg border border-slate-600 px-5 py-3 text-white hover:bg-slate-800"
              >
                <Code2 size={18} />
                LinkedIn
              </a>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <GraduationCap className="mb-4 text-blue-400" size={30} />
          <h3 className="text-xl font-semibold text-white">
            Education
          </h3>
          <p className="mt-3 leading-7 text-slate-400">
            Studying Software Engineering at Bahir Dar
            University, developing knowledge in programming,
            software design, and problem-solving.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
          <Target className="mb-4 text-blue-400" size={30} />
          <h3 className="text-xl font-semibold text-white">
            My Goals
          </h3>
          <p className="mt-3 leading-7 text-slate-400">
            To become a professional software developer,
            build real-world applications, and explore
            artificial intelligence and machine learning.
          </p>
        </section>
      </div>

      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <div className="mb-5 flex items-center gap-3">
          <Code2 className="text-blue-400" size={28} />
          <h3 className="text-xl font-semibold text-white">
            Technical Skills
          </h3>
        </div>

        <div className="flex flex-wrap gap-3">
          {skills.map((skill) => (
            <span
              key={skill}
              className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-300"
            >
              {skill}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-700 bg-slate-900 p-6">
        <div className="mb-4 flex items-center gap-3">
          <BriefcaseBusiness className="text-blue-400" size={28} />
          <h3 className="text-xl font-semibold text-white">
            About This Project
          </h3>
        </div>

        <p className="leading-7 text-slate-400">
          The Forex Trading Journal is a full-stack web
          application designed to help traders manage
          accounts, record trades, organize strategies,
          document trading experiences, and analyze
          their performance.
        </p>

        <p className="mt-3 leading-7 text-slate-400">
          This project represents my practical journey
          in software engineering and full-stack development.
        </p>
      </section>

      <p className="text-center text-sm text-slate-500">
        Designed and developed by Mintesnot Derib.
      </p>
    </div>
  );
}

export default About;
