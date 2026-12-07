const AjaxSpeedruns = ({ url }) => {

    console.log("AjaxSpeedruns running");

    // Tell React that 'items' (an array of objects) is a state variable 
    // that (when changed) should redisplay this component.
    // Set its initial value to [], an empty array.
    const [items, setItems] = React.useState([]);

    // Tell React that "error" is a state variable that (when changed) 
    // should redisplay this component. Set its initial value to null.
    const [error, setError] = React.useState(null);
    const [dbList, setDbList] = React.useState([]);

    const [isLoading, setIsLoading] = React.useState(true);

    const [sortBy, setSortBy] = React.useState("Player_Username"); // leftmost column first
    const [filterInput, setFilterInput] = React.useState(""); // what is typed
    const [filteredList, setFilteredList] = React.useState([]);           // what Search last applied

    // useEffect 2nd parameter is an array of elements that 
    // (if any of those state variables change) should trigger the function specified 
    // as the 1st useEffect parameter. 
    // RUN ONCE PATTERN: If you put [] as 2nd param, it runs the 1st param (fn) once. 
    React.useEffect(() => {

        // ajax_alt takes three parameters: the URL to read, Success Fn, Failure Fn.
        ajax_alt(
            url,

            // success function (anonymous)
            function (obj) {   // success function gets obj from ajax_alt
                if (obj.dbError.length > 0) {
                    setError({ friendly: "Database currently unavailable.", technical: obj.dbError });
                    setItems([]);
                } else {
                    console.log("in AjaxSpeedruns, here is player info list (on the next line):");
                    console.log(obj.playerInfoList);
                    const list = obj.playerInfoList; jsSort(list, "Player_Username", "text");
                    setDbList(list);
                    setFilteredList(list);
                }
                setIsLoading(false); // set isLoading last to prevent premature rendering. 
            },

            // failure function (also anonymous)
            function (msg) {       // failure function gets error message from ajax_alt
                setError({ friendly: "Unable to load the speedrun list from the server.", technical: "AJAX Error: " + msg });
                setIsLoading(false); // set isLoading last to prevent premature rendering.
            }


        );
    }, []);

    const doFilter = (filterInputVal) => {
        let newList = filterObjList(dbList, filterInputVal);
        console.log("function doFilter. filterInputVal is: " + filterInputVal +
            ". See filtered list on next line:");
        console.log(newList);
        setFilteredList(newList);
    };

    const clearFilter = () => {
        setFilterInput("");
        doFilter("");
        setFilteredList(dbList.slice());
    }

    function callInsert() { window.location.hash = "#/speedrunInsert"; }

    function deleteSpeedrun(runObj) {
        modalFw.confirm(
            "Do you really want to delete the speedrun by " + runObj.Player_Username + " (id " + runObj.Player_id + ")?",
            function () {
                ajax_alt(
                    "Player_Info/delete?playerId=" + encodeURIComponent(runObj.Player_id),

                    function (obj) {
                        if (obj.errorMsg.length === 0) {
                            setDbList((prev) => prev.filter((r) => r.Player_id !== runObj.Player_id));
                            setFilteredList((prev) => prev.filter((r) => r.Player_id !== runObj.Player_id));
                            modalFw.snackBar("The speedrun by " + runObj.Player_Username + " was deleted.", 3000);
                        } else {
                            modalFw.alert(obj.errorMsg);
                        }
                    },

                    function (msg) {
                        modalFw.alert("Cannot delete this speedrun because the server could not be reached. " + msg);
                    }
                );
            }
        );
    } // deleteSpeedrun

    function sortByProp(propName, sortType) {
        let listCopy = structuredClone(dbList);

        jsSort(listCopy, propName, sortType);
        console.log("Sorted list is below");
        console.log(listCopy);
        setDbList(listCopy);

        let filteredCopy = structuredClone(filteredList);
        jsSort(filteredCopy, propName, sortType);
        console.log("Sorted filtered list is below");
        console.log(filteredCopy);
        setFilteredList(filteredCopy);
    }


    if (isLoading) {
        console.log("Is Loading...");
        return <div> Loading... </div>
    }

    if (error) {
        console.log("Error...");
        return (
            <div>
                <p><strong>{error.friendly}</strong></p>
                <p>Technical details: {error.technical}</p>
            </div>
        );

    }

    console.log("items for SpeedrunTable on next line");
    console.log(items);

    /* Note that the sort icons are included (below) -- just to show you 
    how to style them -- but these icons do not have any functionality 
    in the Lab Activity. They'll get that in the HW of this module. */
    return (
        <div className="clickSort">
            <h3>
                Filterable Speedrun List &nbsp;
                <img src="icons/dark/blackInsert.png" title="Insert a new speedrun" alt="Insert" onClick={callInsert} />
                &nbsp;
                <input value={filterInput} onChange={(e) => setFilterInput(e.target.value)} />
                &nbsp;
                <button onClick={() => doFilter(filterInput)}>Search</button>
                &nbsp;
                <button onClick={clearFilter}>Clear</button>
            </h3>
            <div className="tableScroll">
            <table>
                <thead>
                <tr>
                    <th></th> {/* column for the edit icon */}
                    <th></th> {/* column for the delete icon */}
                    <th onClick={() => sortByProp("Player_Username", "text")} >
                        <img src="icons/dark/blackDownSort.png" />Username
                    </th>
                    <th onClick={() => sortByProp("Nether_Enter_Time", "time")}
                        className="textAlignCenter">
                        <img src="icons/dark/blackDownSort.png" />Nether Enter Time
                    </th>
                    <th onClick={() => sortByProp("Stronghold_Enter_Time", "time")}
                        className="textAlignCenter">
                        <img src="icons/dark/blackDownSort.png" />Stronghold Enter Time
                    </th>
                    <th onClick={() => sortByProp("Final_Time", "time")}
                        className="textAlignCenter">
                        <img src="icons/dark/blackDownSort.png" />Final Time
                    </th>
                    <th onClick={() => sortByProp("Starting_Structure", "text")}
                        className="textAlignCenter">
                        <img src="icons/dark/blackDownSort.png" />Structure / Bastion
                    </th>
                    <th>Run Notes</th>
                    <th onClick={() => sortByProp("userEmail", "text")}
                        className="textAlignCenter">
                        <img src="icons/dark/blackDownSort.png" />Posted By
                    </th>
                </tr>
                </thead>
                <tbody>
                {
                    filteredList.map((listObj, index) =>
                        <tr key={listObj.Player_id || index}>
                            <td>
                                <a href={"#/speedrunUpdate/" + listObj.Player_id}>
                                    <img src="icons/dark/blackUpdate.png" className="clickLink"
                                        title="Edit this speedrun" alt="Edit" />
                                </a>
                            </td>
                            <td>
                                <img src="icons/dark/blackDelete.png" className="clickLink"
                                    title="Delete this speedrun" alt="Delete" onClick={() => deleteSpeedrun(listObj)} />
                            </td>
                            <td className="skinSizing">{listObj.Player_Username}<br /><img src={listObj.Player_Skin} /></td>
                            <td className="textAlignRight">{listObj.Nether_Enter_Time}</td>
                            <td className="textAlignRight">{listObj.Stronghold_Enter_Time}</td>
                            <td className="textAlignRight">{listObj.Final_Time}</td>
                            <td>
                                <p className="cellLine">{listObj.Starting_Structure}</p>
                                <p className="cellLine">{listObj.Bastion_Type}</p>
                            </td>
                            <td className="notesCell">{listObj.Run_Notes}</td>
                            <td className="emailCell">{listObj.userEmail}</td>
                        </tr>
                    )
                }
                </tbody>
            </table>
            </div>
        </div>
    );

}; // function AjaxCars