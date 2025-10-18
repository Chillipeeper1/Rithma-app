import Card, { CardBody } from "./components/Card";
import List from "./components/List";

function App() {
  const list = ["Item 1", "Item 2", "Item 3"];

  return (
    <Card>
      <CardBody title="Hola mundo" text="Este es el texto" />
      <List data={list} />
    </Card>
  );
}

export default App;
