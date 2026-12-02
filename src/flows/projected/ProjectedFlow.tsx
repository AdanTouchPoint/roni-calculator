import { useStore } from "../../state/store";
import Conversion from "./Conversion";
import Exposure from "./Exposure";
import Investment from "./Investment";
import Plan from "./Plan";
import Product from "./Product";
import ProjectedNetworkScreen from "./ProjectedNetworkScreen";
import ProjectedResult from "./ProjectedResult";
import Start from "./Start";
import WaitCost from "./WaitCost";

export default function ProjectedFlow() {
  const { nav, dispatch, projected, projectedDispatch } = useStore();
  const next = () => dispatch({ type: "next" });

  switch (nav.step) {
    case 1:
      return <Start onNext={next} />;
    case 2:
      return <Product state={projected} onChange={projectedDispatch} onNext={next} />;
    case 3:
      return <Conversion state={projected} onChange={projectedDispatch} onNext={next} />;
    case 4:
      return <Exposure state={projected} onChange={projectedDispatch} onNext={next} />;
    case 5:
      return <Investment state={projected} onChange={projectedDispatch} onNext={next} />;
    case 6:
      return <ProjectedNetworkScreen state={projected} onNext={next} />;
    case 7:
      return <ProjectedResult state={projected} onWait={next} />;
    case 8:
      return <WaitCost state={projected} onPlan={next} />;
    default:
      return <Plan state={projected} />;
  }
}
