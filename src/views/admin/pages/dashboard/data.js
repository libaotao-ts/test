const Chart = {
    chart: {
        type: "area",
        toolbar: {
            show: false
        },
        xaxis: {
            type: 'category',
            categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        },
        dataLabels: {
            enabled: false
        },
    },
    
    stroke: {
        curve: "smooth"
    },
    series: [{
        color: '#680A83',
        data: [20, 60, 40, 51, 42, 42, 30, 25, 20, 40, 30, 40]
    }],
    
}

export{
  Chart,

}