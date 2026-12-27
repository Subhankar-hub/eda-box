import { CliCommands } from '../sections/CliCommands'
import { Features } from '../sections/Features'
import { GetStarted } from '../sections/GetStarted'
import { Hero } from '../sections/Hero'
import { Pdks } from '../sections/Pdks'
import { Platforms } from '../sections/Platforms'
import { Problem } from '../sections/Problem'
import { Roadmap } from '../sections/Roadmap'
import { Toolchain } from '../sections/Toolchain'
import { Workflow } from '../sections/Workflow'

export default function Home() {
  return (
    <>
      <Hero />
      <Problem />
      <Features />
      <Toolchain />
      <Workflow />
      <Pdks />
      <GetStarted />
      <Platforms />
      <CliCommands />
      <Roadmap />
    </>
  )
}
