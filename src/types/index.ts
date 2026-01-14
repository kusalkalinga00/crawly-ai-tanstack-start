export interface NavPrimaryProps {
  items: {
    title: string
    to: string
    activeOptions: {
      exact: boolean
    }
  }[]
}
